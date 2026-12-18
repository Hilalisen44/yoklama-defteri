# Yoklama Defteri: Geliştirme rehberi

Bu belge uygulamayı geliştirmeye devam edecek kişi için yazıldı: ben (Hilal), bir ekip arkadaşım ya da birlikte çalıştığım yapay zekâ. Yeni bir özellik eklemeden önce baştan sona bir kez okumak yeterli.

## 1. Hızlı başlangıç

```bash
python3 kaynak/araclar/derle.py      # siteyi derler: index.html, sw.js, derleme/uygulama.html
bash kaynak/araclar/kontrol.sh       # derler, çeviriyi ve bütün özellikleri test eder
ARACLAR=/araclar bash kaynak/araclar/apk.sh   # Android APK (araçlar için bölüm 8)
```

Testler için bir kez: `pip install playwright && python3 -m playwright install chromium`. Node.js de gerekir (sözdizimi ve çeviri kontrolü).

GitHub'a her yüklemede aynı kontroller **Actions** sekmesinde kendiliğinden çalışır. Yeşil tik her şeyin yolunda olduğunu, kırmızı çarpı bir testin bozulduğunu gösterir.

## 2. Klasörler

| Yol | İçerik |
|---|---|
| `kaynak/surum.json` | Sürüm numarası, Android sürüm kodu ve uygulamadaki “Yenilikler” listesi. Sürüm yalnızca burada yazılır. |
| `kaynak/web/sablon.html` | Sayfanın iskeleti. `<!--CSS-->` ve `<!--JS-->` yerlerine derlemede dosyalar konur. |
| `kaynak/web/stil/` | Görünüm (CSS), ad sırasıyla birleştirilir. Renkler `010-tema.css` içinde tanımlı; 3.3'ün defter görünümü `050-defter.css` içinde ve önceki renkleri ezer. |
| `kaynak/web/js/` | Uygulamanın kodu, ad sırasıyla birleştirilir. |
| `kaynak/web/fonts/`, `kaynak/web/kutuphaneler/` | Gömülü yazı tipleri ve QR kütüphaneleri. |
| `kaynak/android/` | Android kabuğu: Java kodu, simgeler, manifest. |
| `kaynak/araclar/` | Derleme, kontrol ve APK betikleri. |
| `kaynak/testler/` | Otomatik testler (Playwright). |
| `index.html`, `sw.js` | Yayındaki site. **Elle düzenlenmez**, `derle.py` üretir. |
| `derleme/` | Geçici çıktılar. GitHub'a gitmez. |

## 3. Kod dosyaları

Bütün JavaScript dosyaları tek bir blok içinde, ad sırasıyla art arda çalışır. Bir dosya kendinden önceki dosyalardaki her şeyi kullanabilir. Numaralar 10'ar artar; araya yeni dosya koymak için boşluk vardır (örneğin `175-yeni-ozellik.js`).

| Dosya | Ne yapar |
|---|---|
| `010-dil.js` | Gün ve ay adları |
| `020-ceviri-en.js` | İngilizce sözlük: Türkçe metin → İngilizce |
| `030-ceviri.js` | `t('metin', {değişken})` çeviri işlevi |
| `040-yardimcilar.js` | Tarih, biçim, `$`, `esc` gibi küçük yardımcılar ve **eklenti noktaları** (`onAct`, `onChange`, `onRender`) |
| `050-veri.js` | Veri yapısı (`blank`), örnek öğrenci (`sample`), eski verileri yükseltme (`normalize`), kaydetme |
| `060-foto.js` | Not fotoğrafları (IndexedDB) |
| `070-tatiller.js` | Resmi tatiller ve okul tatilleri |
| `080-akademik-takvim.js` | Bingöl 2026–2027 takvimi ve kişisel tarihler |
| `090-devamsizlik.js` | Devamsızlık hesapları: teori/uygulama, hak, “gelmezsen ne olur”, birim dönüştürme, bekleyen yoklamalar |
| `100-notlar.js` | Not hesapları: bileşenler, harf notu, şartlı geçme, hedef not, AGNO, haftalık yük |
| `110-paylasma.js` | Kopyalama, paylaşma, dosya kaydetme, program kodu ve QR |
| `120-android.js` | Android köprüsü: bildirim planı, widget, bildirimden gelen yoklamalar |
| `130-tema.js` | Açık/koyu tema, yazı boyutu |
| `140-ortak.js` | Yoklama düğmeleri gibi birden çok ekranda kullanılan parçalar |
| `150-bugun.js` | Bugün ekranı ve sınav modu |
| `160-program.js` | Haftalık program |
| `170-dersler.js` | Derslerim, ders ayrıntısı, not bileşenleri, grafikler |
| `180-takvim.js` | Sınav ve çalışma, aylık takvim |
| `190-ayarlar.js` | Ayarlar |
| `200-cati.js` | Sekmeler, kurulum bandı, `renderAll`, `commit`, `show` |
| `210-pencereler.js` | Açılır pencere (`openDlg`, `closeDlg`) |
| `220-formlar.js` | Ders, sınav, gün ekleme formları; kod yükleme; yedek; hoş geldin; yenilikler |
| `230-rapor.js` | Dönem raporu (PDF) ve CSV |
| `240-olaylar.js` | Dokunma ve değişiklik olayları |
| `250-baslat.js` | Uygulamayı başlatır |

## 4. Yeni bir özellik eklemek

1. **Kendi dosyanı aç.** Örneğin `kaynak/web/js/185-hatirlatici.js`. Mevcut dosyaları değiştirmek yerine yeni dosya eklemek, ileride neyin nereden geldiğini bulmayı kolaylaştırır.
2. **Ekrana bir şey koy.** Ya ilgili `render…` işlevine ekle ya da kendi dosyanda `onRender` kullan.
3. **Düğmelere iş bağla.** Düğmeye `data-act="ad"` ver ve kendi dosyanda `onAct('ad', …)` yaz. `240-olaylar.js` dosyasına dokunmana gerek yok.
4. **Veriyi değiştirdiysen `commit('mesaj')` çağır.** Kaydeder, ekranları yeniden çizer, Android bildirimlerini günceller ve mesajı gösterir.
5. **Her metni `t('…')` içine yaz**, İngilizcesini `020-ceviri-en.js` dosyasına ekle.
6. **Test ekle** (`kaynak/testler/`), sonra `bash kaynak/araclar/kontrol.sh`.

Örnek, Ayarlar'a bir düğme ekleyen küçük bir özellik:

```js
/* 195-motivasyon.js */
const SOZLER=['Bugün bir adım','Az kaldı','Devam!'];
onRender(()=>{
  const v=$('#v-ayarlar');
  if(!v.querySelector('[data-act="soz"]'))
    v.insertAdjacentHTML('beforeend',`<button data-act="soz">${t('Bana bir söz söyle')}</button>`);
});
onAct('soz',()=>toast(t(SOZLER[Math.floor(Math.random()*SOZLER.length)])));
```

Bir giriş alanını dinlemek için `onChange(el=>{ if(el.id!=='benimAlan') return; …; commit(t('Kaydedildi')); return true; })`. `true` döndürmek “bu alan benimdi, başkasına sorma” demektir.

## 5. Veri kuralları

Bütün veriler telefonda, tarayıcının `localStorage` alanında `yoklama-defteri-v2` anahtarıyla tek bir nesne (`S`) olarak durur. Fotoğraflar ayrı (IndexedDB). Sunucu yok, hesap yok. Bu böyle kalmalı.

- **Yeni alan eklerken** varsayılan değeri `050-veri.js` içindeki `blank()` işlevine yaz.
- **Eski kullanıcıları unutma.** Telefonunda eski sürümün verisi olan biri uygulamayı güncellediğinde `normalize()` çalışır. Yeni alan eski veride yoksa orada tamamla. Bir alanın biçimini değiştiriyorsan eskisini yenisine çeviren kodu da orada yaz (3.2'de `grades` ve `vizeW` alanlarının `comps` listesine çevrilmesi gibi) ve `s.v` sayısını bir artır.
- **Eski yedekler her zaman yüklenebilmeli.** Yedek dosyası da `normalize()` üzerinden geçer.
- `test_veri_ve_android.py` içindeki eski sürüm verisiyle yapılan testi yeni alanlar için genişlet.

Önemli alanlar: `courses` (dersler: `slots`, `absMax`/`absUnit`, `lab`, `comps`, `but`, `credit`, `notes`), `log` (yoklama kayıtları), `events` (sınav ve ödevler), `study` (çalışma), `holidays`, `acad` (kişisel akademik tarihler), `archive` (geçmiş dönemler), `settings`, `term`.

## 6. Çeviri

Ekranda görünen her Türkçe metin `t('…')` içinde yazılır. İngilizcesi `020-ceviri-en.js` sözlüğüne eklenir. `node kaynak/araclar/ceviri_kontrol.js` eksik olanları listeler; eksik varsa kontrol başarısız olur.

## 7. Android tarafı

Android uygulaması aynı web sayfasını bir WebView içinde açan ince bir kabuktur. Web kodu `IS_APP` doğruysa `window.YoklamaApp` üzerinden telefona erişir:

| JavaScript'ten | Ne yapar | Java |
|---|---|---|
| `share`, `copy` | Paylaş, panoya kopyala | `Bridge.java` |
| `saveFile2(ad, metin, tür)` | Dosya kaydetme ekranını açar; kaydedilince `YoklamaSaved(ad)` çağrılır | `MainActivity.saveDocument` |
| `printHtml(html, başlık)` | Yazdırma / PDF olarak kaydetme | `MainActivity.printHtml` |
| `schedule(json)` | Bildirimleri kurar; `mark` ve `acts` varsa bildirimde yoklama düğmeleri çıkar | `Notif.java` |
| `takeMarks()` | Bildirim düğmeleriyle işaretlenen yoklamaları verir | `Notif.takeMarks` |
| `updateWidget(json)` | Ana ekran widget'ı | `Widget.java` |
| `requestNotif`, `notifStatus`, `vibrate`, `setBars` | İzin, titreşim, sistem çubukları | `MainActivity` |

Java'dan web'e: `YoklamaResume`, `YoklamaNotifResult`, `YoklamaPullMarks`, `YoklamaSaved`, `YoklamaBack`.

Yeni bir telefon yeteneği eklemek için: `Bridge.java` içine `@JavascriptInterface` bir yöntem yaz, web tarafında `if(IS_APP&&window.YoklamaApp.yeniYontem)` ile kontrol ederek çağır. Böylece site ve iPhone bu özellik olmadan da çalışmaya devam eder. Java'da lambda kullanma (dex dönüştürücü desteklemiyor), anonim sınıf kullan.

Uygulama internet izni istemez (manifestte `INTERNET` yok). Bu bilinçli bir gizlilik kararı.

## 8. Android derleme araçları

`apk.sh` bir `ARACLAR` klasörü ister. İçinde şunlar olmalı:

| Ad | Nereden |
|---|---|
| `apktool.jar` | github.com/iBotPeaches/Apktool, sürüm 2.9.3 |
| `uber-apk-signer.jar` | github.com/patrickfav/uber-apk-signer |
| `android.jar` | Android SDK, `platforms/android-28/android.jar` |
| `dex-tools/` | dex2jar 2.4 (içinde `d2j-jar2dex.sh` olan klasör) |
| `aapt2` | `apktool.jar` içinden `prebuilt/linux/aapt2_64` |
| `bundletool.jar` | github.com/google/bundletool, sürüm 1.17.2 (yalnızca Play Store paketi için) |

APK, `uber-apk-signer` içindeki sabit hata ayıklama anahtarıyla imzalanır. Bu sayede her yeni sürüm telefondaki eskisinin üstüne verileri silmeden kurulur. İmzalama yöntemini değiştirme. Değişirse kullanıcılar uygulamayı silip yeniden kurmak zorunda kalır ve verilerini kaybeder.

Play Store paketi (AAB) ayrı bir yükleme anahtarıyla (`upload.jks`) imzalanır: `YUKLEME_ANAHTARI=… YUKLEME_SIFRESI=… ARACLAR=… bash kaynak/araclar/apk.sh`. **Anahtar ve şifresi asla GitHub'a yüklenmez** (`.gitignore` bunu engeller); kaybolursa Play Store'daki uygulama güncellenemez.

## 9. Yeni sürüm çıkarmak

1. `kaynak/surum.json`: `surum` (örneğin `3.3`), `kod` (bir artır), `yenilikler` (uygulamada “Yenilikler” penceresinde görünür; İngilizcelerini de ekle).
2. `DEGISIKLIKLER.md` dosyasına sürümü yaz.
3. `bash kaynak/araclar/kontrol.sh`: hepsi geçmeli.
4. `ARACLAR=… bash kaynak/araclar/apk.sh`, sonra `derleme/YoklamaDefteri-X.apk` dosyasını depo kökündeki `YoklamaDefteri.apk` üzerine kopyala.
5. Yükle (commit ve push). Site birkaç dakika içinde güncellenir; siteyi ya da iPhone'da ana ekrana eklenen uygulamayı kullananlar bir sonraki açılışta yeni sürümü alır. Android kullanıcıları yeni APK'yı sitedeki düğmeden indirip eskisinin üstüne kurar.

## 10. Değişmemesi gerekenler

- Veriler yalnızca cihazda kalır. Hesap, sunucu ya da takip kodu eklenmez.
- Site internetsiz de açılır: dışarıdan yazı tipi, kütüphane ya da resim çekilmez; her şey dosyanın içine gömülür.
- Eski sürümün verisi ve yedeği her zaman açılır.
- Kullanıcı arayüzü sade kalır: yeni özellik ilk ekranı kalabalıklaştırıyorsa ayrıntıya ya da Ayarlar'a taşınır.
