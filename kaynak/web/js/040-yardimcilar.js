/* ================= yardımcılar ================= */
const WEEK=[1,2,3,4,5,6,0];
const KEY='yoklama-defteri-v2',OLDKEY='yoklama-defteri-v1';
const IS_APP=!!window.YoklamaApp;
const IN_FRAME=(()=>{try{return window.top!==window}catch(e){return true}})();
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const today=()=>ymd(new Date());
const diffDays=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const num=v=>(v===''||v==null||isNaN(Number(v)))?null:Number(v);
const fmt=n=>{const s=String(Math.round(n*100)/100);return LANG()==='tr'?s.replace('.',','):s};
const fmt1=n=>{const s=String(Math.round(n*10)/10);return LANG()==='tr'?s.replace('.',','):s};
const col=i=>`var(--k${(Number(i)||0)%8})`;
const yr=d=>parse(d).getFullYear()!==new Date().getFullYear()?' '+parse(d).getFullYear():'';
function fmtDate(s){const d=parse(s),n=NM();return LANG()==='en'?`${n.days[d.getDay()]}, ${n.months[d.getMonth()]} ${d.getDate()}`:`${d.getDate()} ${n.months[d.getMonth()]} ${n.days[d.getDay()]}`}
function relDate(s){const k=diffDays(s,today());if(k===0)return t('Bugün');if(k===1)return t('Dün');const d=parse(s),n=NM();return LANG()==='en'?`${n.short[d.getDay()]}, ${n.months[d.getMonth()].slice(0,3)} ${d.getDate()}`:`${n.days[d.getDay()]}, ${d.getDate()} ${n.months[d.getMonth()].slice(0,3)}`}
function dur(mins){const h=Math.floor(mins/60),m=Math.round(mins%60);return h?t('{h} sa {m} dk',{h,m}):t('{m} dk',{m})}
const addMin=(hhmm,min)=>{const [h,m]=hhmm.split(':').map(Number);const x=h*60+m+min;return pad(Math.floor(x/60)%24)+':'+pad(x%60)};

/* ================= eklenti noktaları =================
   Yeni bir özellik kendi dosyasında bunları kullanır; olaylar dosyasına dokunmak gerekmez.
   Ayrıntı: GELISTIRME.md */
const ACTIONS={},CHANGES=[],RENDERS=[];
/* data-act="ad" olan bir düğmeye basılınca çalışır.  Örnek: onAct('selamla',el=>toast('Merhaba')) */
function onAct(name,fn){ACTIONS[name]=fn}
/* Bir giriş alanı değişince çalışır; işi yaptıysa true döndürür.  Örnek: onChange(el=>{if(el.id!=='x')return;...;return true}) */
function onChange(fn){CHANGES.push(fn)}
/* Ekran her yeniden çizildiğinde çalışır.  Örnek: onRender(()=>{...}) */
function onRender(fn){RENDERS.push(fn)}

