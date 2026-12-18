#!/usr/bin/env bash
# Android uygulamasını (APK) ve isteğe bağlı olarak Play Store paketini (AAB) derler.
#
# Kullanım:
#   ARACLAR=/araclar/klasoru bash kaynak/araclar/apk.sh
#
# ARACLAR klasöründe şunlar olmalı (nereden indirileceği GELISTIRME.md'de):
#   apktool.jar, uber-apk-signer.jar, android.jar (Android 28 platformu),
#   dex-tools/ (dex2jar 2.4), aapt2, bundletool.jar
#
# Play Store paketi için ayrıca (bunlar GitHub'a asla yüklenmez):
#   YUKLEME_ANAHTARI=/yol/upload.jks  YUKLEME_SIFRESI=...
#
# Çıktılar derleme/ klasörüne yazılır.
set -euo pipefail
KOK="$(cd "$(dirname "$0")/../.." && pwd)"
: "${ARACLAR:?ARACLAR klasörünü belirt}"
SURUM=$(python3 -c "import json;print(json.load(open('$KOK/kaynak/surum.json'))['surum'])")
KOD=$(python3 -c "import json;print(json.load(open('$KOK/kaynak/surum.json'))['kod'])")
D="$KOK/derleme"; P="$D/android"; rm -rf "$P" "$D/sinif" "$D"/*.apk "$D"/*.aab; mkdir -p "$P/assets" "$D/sinif"

python3 "$KOK/kaynak/araclar/derle.py"
cp "$KOK/kaynak/android/AndroidManifest.xml" "$P/"
cp -r "$KOK/kaynak/android/res" "$P/"
cp "$D/uygulama.html" "$P/assets/index.html"
sed -e "s/versionCode: '[0-9]*'/versionCode: '$KOD'/" -e "s/versionName: '[^']*'/versionName: '$SURUM'/" "$KOK/kaynak/android/apktool.yml" > "$P/apktool.yml"

echo "Java derleniyor"
javac -nowarn -source 8 -target 8 -cp "$ARACLAR/android.jar" -d "$D/sinif" "$KOK"/kaynak/android/java/com/hilal/yoklama/*.java 2>&1 | grep -vE "warning|Picked up|^Note" || true
(cd "$D/sinif" && jar cf "$D/classes.jar" com)
bash "$ARACLAR/dex-tools/d2j-jar2dex.sh" -f -o "$D/classes.dex" "$D/classes.jar" >/dev/null 2>&1

echo "APK paketleniyor"
java -jar "$ARACLAR/apktool.jar" b "$P" -o "$D/imzasiz.apk" 2>&1 | grep -E "Built|rror" || true
python3 - "$D" <<'PY'
import sys,zipfile
d=sys.argv[1];zi=zipfile.ZipFile(d+'/imzasiz.apk');zo=zipfile.ZipFile(d+'/imzasiz2.apk','w')
for i in zi.infolist():
    if i.filename!='classes.dex': zo.writestr(i,zi.read(i.filename))
zo.write(d+'/classes.dex','classes.dex',compress_type=zipfile.ZIP_DEFLATED);zo.close()
PY
mv "$D/imzasiz2.apk" "$D/imzasiz.apk"
# uber-apk-signer'ın içindeki hata ayıklama anahtarı her zaman aynıdır; böylece yeni sürüm eskisinin üstüne kurulur.
java -jar "$ARACLAR/uber-apk-signer.jar" -a "$D/imzasiz.apk" -o "$D/imzali" 2>&1 | grep -E "signature verified" || { echo "İmzalama başarısız"; exit 1; }
mv "$D"/imzali/*.apk "$D/YoklamaDefteri-$SURUM.apk"; rm -rf "$D/imzali" "$D/imzasiz.apk"
echo "Hazır: derleme/YoklamaDefteri-$SURUM.apk"

if [ -n "${YUKLEME_ANAHTARI:-}" ]; then
  echo "Play Store paketi (AAB) hazırlanıyor"
  A="$D/aab"; rm -rf "$A"; mkdir -p "$A"
  python3 - "$P/AndroidManifest.xml" "$A/AndroidManifest.xml" "$KOD" "$SURUM" <<'PY'
import sys
s=open(sys.argv[1]).read()
s=s.replace('package="com.hilal.yoklama">','package="com.hilal.yoklama" android:versionCode="%s" android:versionName="%s">\n    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="36"/>'%(sys.argv[3],sys.argv[4]),1)
open(sys.argv[2],'w').write(s)
PY
  FW="${APKTOOL_FRAMEWORK:-$HOME/.local/share/apktool/framework/1.apk}"
  "$ARACLAR/aapt2" compile --dir "$P/res" -o "$A/res.zip"
  "$ARACLAR/aapt2" link --proto-format -o "$A/base.apk" -I "$FW" --manifest "$A/AndroidManifest.xml" -A "$P/assets" "$A/res.zip" --auto-add-overlay
  mkdir "$A/mod"; (cd "$A/mod" && unzip -q ../base.apk && mkdir manifest dex && mv AndroidManifest.xml manifest/ && cp "$D/classes.dex" dex/)
  (cd "$A/mod" && python3 -c "
import zipfile,os
zo=zipfile.ZipFile('../base.zip','w',zipfile.ZIP_DEFLATED)
for r,d,f in os.walk('.'):
    for x in f: p=os.path.join(r,x)[2:]; zo.write(p,p)
zo.close()")
  java -jar "$ARACLAR/bundletool.jar" build-bundle --modules="$A/base.zip" --output="$D/YoklamaDefteri-$SURUM.aab" 2>&1 | grep -v "Picked up" || true
  jarsigner -keystore "$YUKLEME_ANAHTARI" -storepass "$YUKLEME_SIFRESI" -sigalg SHA256withRSA -digestalg SHA-256 "$D/YoklamaDefteri-$SURUM.aab" yoklama-upload >/dev/null 2>&1
  java -jar "$ARACLAR/bundletool.jar" validate --bundle="$D/YoklamaDefteri-$SURUM.aab" >/dev/null 2>&1 && echo "Hazır: derleme/YoklamaDefteri-$SURUM.aab"
  rm -rf "$A"
fi
