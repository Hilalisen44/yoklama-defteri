# Yoklama Defteri

Üniversite öğrencileri için devamsızlık, not ve sınav takibi. Hesap yok, internet yok, veriler sadece telefonda.

## Kur

- **Android:** [YoklamaDefteri.apk](YoklamaDefteri.apk) dosyasını indir, dokun, “Yükle”. “Bilinmeyen kaynaklara izin ver” sorulursa izin ver.
- **iPhone:** Bu sitenin adresini Safari’de aç → Paylaş → **Ana Ekrana Ekle**.
- **Bilgisayar:** Siteyi Chrome veya Edge’de aç, adres çubuğundaki yükle simgesine bas.

## Özellikler

- Her ders için hocanın verdiği devamsızlık hakkı, kutucuklarla; hak ders, saat, hafta ya da yüzde olarak girilebilir
- Teori ve uygulama (lab) devamsızlığı ayrı sayılabilir
- Her dersin altında “Gelmezsen ne olur?” önizlemesi
- Bekleyen yoklamalar, tek dokunuşla Geldim / Gelmedim / Raporlu / Ders yapılmadı, 5 saniyelik geri alma
- Android’de ders bitince bildirimden tek dokunuşla yoklama
- Resmi tatiller ve Bingöl Üniversitesi 2026–2027 akademik takvimi hazır, okul tatilleri ve tarihler eklenebilir
- Esnek notlar: vize, final, ödev, proje, quiz, laboratuvar; bütünleme, şartlı ve koşulsuz geçme, harf notu
- Hedef harf notu ve hedef ortalama hesabı, kredi özeti, dönem ve genel ortalama
- Sınav ve ödev geri sayımı, yoğun hafta ve sınav çakışması uyarısı, aylık takvim, sınav modu
- QR kodla sınıfa program ve sınav tarihleri paylaşma; alttan/üstten dersler seçilebilir
- Dönem raporu (PDF) ve Excel için CSV, yedek hatırlatıcısı
- Ders notları ve fotoğraf, çalışma sayacı ve grafikler, haftalık tablo, dönem arşivi
- Bildirimler ve ana ekran widget’ı (Android), açık/koyu tema, büyük yazı, Türkçe ve İngilizce

[Gizlilik politikası](gizlilik.html)

## Geliştirme

Kodun düzeni, yeni özellik ekleme, veri kuralları ve sürüm çıkarma adımları [GELISTIRME.md](GELISTIRME.md) dosyasında. Sürüm geçmişi [DEGISIKLIKLER.md](DEGISIKLIKLER.md) dosyasında.

| Yol | İçerik |
|---|---|
| `index.html`, `sw.js`, `manifest.webmanifest` | Web uygulaması (GitHub Pages bunu yayınlar; `derle.py` üretir) |
| `YoklamaDefteri.apk` | Android kurulum dosyası |
| `kaynak/web/` | Uygulamanın kaynak kodu: `js/`, `stil/`, `sablon.html` |
| `kaynak/android/` | Android tarafı: Java kodu, kaynaklar, manifest |
| `kaynak/araclar/` | Derleme, kontrol ve APK betikleri |
| `kaynak/testler/` | Otomatik testler |
| `lisanslar/` | Kullanılan font ve kütüphanelerin lisansları |

Geliştiren: Hilal İsen · Bingöl
