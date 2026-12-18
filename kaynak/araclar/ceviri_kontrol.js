// İngilizce çevirisi eksik metinleri bulur.  Kullanım: node kaynak/araclar/ceviri_kontrol.js
// Uygulamadaki her t('...') metni kaynak/web/js/020-ceviri-en.js içinde bulunmalı.
const fs=require('fs'),path=require('path');
const KOK=path.join(__dirname,'..','..'),JS=path.join(KOK,'kaynak','web','js');
const dosyalar=fs.readdirSync(JS).filter(x=>x.endsWith('.js')).sort();
const kod=dosyalar.map(f=>fs.readFileSync(path.join(JS,f),'utf8')).join('');
const enMetin=fs.readFileSync(path.join(JS,'020-ceviri-en.js'),'utf8');
const EN=eval('('+enMetin.slice(enMetin.indexOf('{'),enMetin.lastIndexOf('}')+1)+')');
const anahtar=new Set();let m;
const re=/\bt\('((?:[^'\\]|\\.)*)'/g;while((m=re.exec(kod)))anahtar.add(m[1].replace(/\\'/g,"'"));
// t(x) ile çevrilen listeler
const liste=(bas,son)=>{const i=kod.indexOf(bas);if(i<0)return;const p=kod.slice(i,kod.indexOf(son,i));const r=/'((?:[^'\\]|\\.)*)'/g;let x;while((x=r.exec(p)))anahtar.add(x[1].replace(/\\'/g,"'"))};
liste('const COMP_TPL=','];\nfunction detailHtml');liste('const ABS_UNITS=','];');liste('const ACAD_TPL=',']]}};');liste('const STATUS=','};');liste('const TYPES=','};');
JSON.parse(fs.readFileSync(path.join(KOK,'kaynak','surum.json'),'utf8')).yenilikler.forEach(x=>anahtar.add(x));
const atla=/^(t|u|ders|saat|hafta|yuzde|sinav|odev|proje|quiz|present|absent|excused|cancelled|exam|info|start|bingol-2026|\d{4}-\d\d-\d\d.*|\d{4}-\d{4} (Güz|Bahar)|Bingöl Üniversitesi 2026–2027|[A-Z]{2}|)$/;
const eksik=[...anahtar].filter(k=>!atla.test(k)&&!(k in EN));
if(eksik.length){console.log('İngilizce çevirisi eksik '+eksik.length+' metin:\n  '+eksik.join('\n  '));process.exit(1)}
console.log('Çeviri tamam: '+anahtar.size+' metin');
