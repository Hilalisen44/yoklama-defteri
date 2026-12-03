set -e; cd /home/claude/yd3
python3 build.py >/dev/null
cp index.html apk/assets/index.html
rm -rf apk/build unsigned.apk signed
java -jar /home/claude/yd2/tools/apktool.jar b apk -o unsigned.apk 2>&1 | grep -E "Built"
python3 - <<'PY'
import zipfile
zi=zipfile.ZipFile('/home/claude/yd3/unsigned.apk');zo=zipfile.ZipFile('/home/claude/yd3/unsigned2.apk','w')
for i in zi.infolist():
    if i.filename!='classes.dex': zo.writestr(i,zi.read(i.filename))
zo.write('/home/claude/yd3/classes.dex','classes.dex',compress_type=zipfile.ZIP_DEFLATED);zo.close()
PY
mv unsigned2.apk unsigned.apk
java -jar /home/claude/yd2/tools/signer.jar -a unsigned.apk -o signed 2>&1 | grep -E "signature verified"
cp signed/*.apk /mnt/user-data/outputs/YoklamaDefteri-3.1.apk
cd aab; rm -rf mod base*.zip base.apk YoklamaDefteri-3.1.aab
python3 - <<'PY'
s=open('/home/claude/yd3/apk/AndroidManifest.xml').read()
s=s.replace('package="com.hilal.yoklama">','package="com.hilal.yoklama" android:versionCode="6" android:versionName="3.1">\n    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="36"/>',1)
open('/home/claude/yd3/aab/AndroidManifest.xml','w').write(s)
PY
./aapt2_64 compile --dir /home/claude/yd3/apk/res -o res.zip
./aapt2_64 link --proto-format -o base.apk -I ~/.local/share/apktool/framework/1.apk --manifest AndroidManifest.xml -A /home/claude/yd3/apk/assets res.zip --auto-add-overlay
mkdir mod && cd mod && unzip -q ../base.apk && mkdir manifest dex && mv AndroidManifest.xml manifest/ && cp /home/claude/yd3/classes.dex dex/
python3 - <<'PY'
import zipfile,os
zo=zipfile.ZipFile('/home/claude/yd3/aab/base.zip','w',zipfile.ZIP_DEFLATED)
for r,d,f in os.walk('.'):
    for x in f: p=os.path.join(r,x)[2:]; zo.write(p,p)
zo.close()
PY
cd ..; java -jar ../dl/bundletool.jar build-bundle --modules=base.zip --output=YoklamaDefteri-3.1.aab 2>&1 | grep -v "Picked up" || true
PW=$(cat .pw); jarsigner -keystore upload.jks -storepass "$PW" -sigalg SHA256withRSA -digestalg SHA-256 YoklamaDefteri-3.1.aab yoklama-upload >/dev/null 2>&1
jarsigner -verify YoklamaDefteri-3.1.aab 2>&1 | grep -E "verified"
java -jar ../dl/bundletool.jar validate --bundle=YoklamaDefteri-3.1.aab >/dev/null 2>&1 && echo "aab valid"
