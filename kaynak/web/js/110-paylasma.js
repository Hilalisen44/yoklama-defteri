/* ================= paylaşma, kopyalama, dosya ================= */
let toastTimer;
function toast(msg,undoSnap){document.querySelectorAll('.toast').forEach(x=>x.remove());const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');
  const sp=document.createElement('span');sp.textContent=msg;el.appendChild(sp);
  if(undoSnap){const b=document.createElement('button');b.type='button';b.textContent=t('Geri al');b.onclick=()=>{el.remove();try{S=normalize(JSON.parse(undoSnap));save();renderAll();nativeSync();toast(t('Geri alındı'))}catch(e){}};el.appendChild(b)}
  document.body.appendChild(el);clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.remove(),undoSnap?5000:2600)}
function haptic(){try{if(IS_APP&&window.YoklamaApp.vibrate)window.YoklamaApp.vibrate(18);else if(navigator.vibrate)navigator.vibrate(15)}catch(e){}}
const reduceMotion=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function copyText(text){
  const fb=()=>{const ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,text.length);let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();return ok};
  if(IS_APP&&window.YoklamaApp.copy){try{window.YoklamaApp.copy(text);return Promise.resolve(true)}catch(e){}}
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(text).then(()=>true,()=>fb());
  return Promise.resolve(fb());
}
const canShare=()=>IS_APP||(!!navigator.share&&!IN_FRAME);
function shareText(text,title){
  if(IS_APP){try{window.YoklamaApp.share(text);return}catch(e){}}
  if(navigator.share&&!IN_FRAME){navigator.share({title,text}).catch(err=>{if(err&&err.name!=='AbortError')copyText(text).then(ok=>toast(ok?t('Kopyalandı'):t('Kopyalanamadı, metni elle seç')))});return}
  copyText(text).then(ok=>toast(ok?t('Kopyalandı'):t('Kopyalanamadı, metni elle seç')));
}
const canSaveFile=()=>IS_APP||!IN_FRAME;
function saveFile(name,text,mime){
  mime=mime||'application/json';
  if(IS_APP){try{if(window.YoklamaApp.saveFile2)window.YoklamaApp.saveFile2(name,text,mime);else window.YoklamaApp.saveFile(name,text);return true}catch(e){}}
  try{const url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast(mime==='application/json'?t('Yedek dosyası hazırlandı'):t('Dosya hazırlandı'));return true}catch(e){toast(t('Dosya kaydedilemedi'));return false}
}
function b64e(str){const by=new TextEncoder().encode(str);let s='';by.forEach(b=>s+=String.fromCharCode(b));return btoa(s)}
function b64d(b){return new TextDecoder().decode(Uint8Array.from(atob(b),c=>c.charCodeAt(0)))}
function programCode(){
  const data=S.courses.map(c=>{const o={n:c.name,t:c.teacher||undefined,r:c.room||undefined,c:c.color,m:c.absMax,u:c.absUnit,k:c.credit||undefined,
    s:c.slots.map(x=>hasLab(c)&&x.kind==='u'?[x.day,x.start,x.hours,'u']:[x.day,x.start,x.hours]),g:(c.comps||[]).map(x=>x.fin?[x.n,x.w,1]:[x.n,x.w])};
    if(c.lab){o.lm=c.lab.absMax;o.lu=c.lab.absUnit}return o});
  const idx=id=>S.courses.findIndex(c=>c.id===id),t0=today();
  const ev=S.events.filter(e=>!e.done&&e.date>=t0).slice(0,25).map(e=>[e.type,idx(e.courseId),e.title||'',e.date,e.time||'']);
  const hol=S.holidays.map(h=>({n:h.n,f:h.from,t:h.to}));
  const o={c:data};if(hol.length)o.h=hol;if(ev.length)o.e=ev;
  return 'YD2-'+b64e(JSON.stringify(o));
}
function readCode(text){
  const m=String(text).replace(/\s+/g,'').match(/YD([12])-([A-Za-z0-9+/=]+)/);if(!m)throw new Error('kod');
  const raw=JSON.parse(b64d(m[2]));const arr=Array.isArray(raw)?raw:raw&&Array.isArray(raw.c)?raw.c:null;if(!arr)throw new Error('biçim');
  const okd=x=>/^\d{4}-\d\d-\d\d$/.test(x),clampN=(x,a,b,d)=>Math.min(b,Math.max(a,Number.isFinite(Number(x))?Number(x):d));
  const holidays=(raw&&Array.isArray(raw.h)?raw.h:[]).filter(x=>x&&okd(x.f)).map(x=>({id:uid(),n:String(x.n||t('Okul tatili')).slice(0,40),from:x.f,to:okd(x.t)?x.t:x.f}));
  const courses=arr.filter(x=>x&&x.n).map((x,i)=>{
    const lab=x.lm!=null?{absMax:clampN(x.lm,0,99,2),absUnit:x.lu==='saat'?'saat':'ders'}:null;
    const comps=Array.isArray(x.g)&&x.g.length?x.g.slice(0,10).map(g=>({id:uid(),n:String(g[0]||'').slice(0,30)||t('Not'),w:clampN(g[1],0,100,0),v:null,...(g[2]?{fin:true}:{})})):(()=>{const w=Number.isFinite(Number(x.w))?clampN(x.w,0,90,40):40;return[{id:uid(),n:t('Vize'),w,v:null},{id:uid(),n:t('Final'),w:100-w,v:null,fin:true}]})();
    return{id:uid(),name:String(x.n).slice(0,60),teacher:String(x.t||'').slice(0,50),room:String(x.r||'').slice(0,30),
      color:(Number(x.c)||i)%8,absMax:x.m!=null?clampN(x.m,0,99,4):4,absUnit:x.u==='saat'?'saat':'ders',lab,credit:Math.max(0,Number(x.k)||0),comps,but:null,notes:[],
      slots:(x.s||[]).map(y=>({day:clampN(y[0],0,6,1),start:/^\d\d:\d\d$/.test(y[1])?y[1]:'09:00',hours:clampN(y[2],1,10,1),kind:lab&&y[3]==='u'?'u':'t'}))}});
  const events=(raw&&Array.isArray(raw.e)?raw.e:[]).filter(e=>Array.isArray(e)&&okd(e[3])&&TYPES[e[0]]).map(e=>({type:e[0],ci:Number(e[1]),title:String(e[2]||'').slice(0,80),date:e[3],time:/^\d\d:\d\d$/.test(e[4])?e[4]:''}));
  return{courses,holidays,events};
}
function applyCode(r,pick,withEvents,replace){
  const chosen=r.courses.filter((c,i)=>pick.includes(i));
  if(!chosen.length){toast(t('En az bir ders seç'));return false}
  if(S.isSample){const keep={settings:S.settings};S=blank();S.settings=keep.settings}
  else if(replace){S.courses=[];S.log=[];S.events=S.events.filter(x=>!x.courseId)}
  S.courses.push(...chosen);
  r.holidays.forEach(h=>{if(!S.holidays.some(x=>x.from===h.from&&x.to===h.to))S.holidays.push(h)});
  let ne=0;
  if(withEvents)r.events.forEach(e=>{const c=pick.includes(e.ci)?r.courses[e.ci]:null;if(e.ci>=0&&!c)return;
    const cid=c?c.id:'';if(S.events.some(x=>x.date===e.date&&x.type===e.type&&(x.courseId===cid||(courseById(x.courseId)||{}).name===(c&&c.name))))return;
    S.events.push({id:uid(),type:e.type,courseId:cid,title:e.title,date:e.date,time:e.time,done:false});ne++});
  closeDlg();commit(ne?t('{n} ders ve {e} sınav/ödev tarihi eklendi',{n:chosen.length,e:ne}):t('{n} ders eklendi',{n:chosen.length}));show('program');return true;
}
function qrSvg(text){
  if(typeof qrcode!=='function')return'';
  let q;try{q=qrcode(0,'L');q.addData(text);q.make()}catch(e){return `<p class="muted small" style="color:#18202f">${t('Program QR koda sığmayacak kadar büyük. Aşağıdaki metni paylaş.')}</p>`}
  const n=q.getModuleCount(),m=2;let d='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+m} ${r+m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n+m*2} ${n+m*2}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

function decodeImage(img){
  const k=Math.min(1,1200/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height);
  const r=typeof jsQR==='function'?jsQR(d.data,c.width,c.height,{inversionAttempts:'attemptBoth'}):null;return r&&r.data;
}
let scanStream=null,scanRAF=0;
function stopScan(){cancelAnimationFrame(scanRAF);if(scanStream){scanStream.getTracks().forEach(x=>x.stop());scanStream=null}}
async function startScan(video,onCode){
  try{scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});video.srcObject=scanStream;video.setAttribute('playsinline','');await video.play()}
  catch(e){stopScan();toast(t('Kamera açılamadı. Kamera iznini kontrol et ya da QR fotoğrafından oku.'));return false}
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
  const tick=()=>{if(!scanStream)return;if(video.readyState>=2){const w=video.videoWidth,h=video.videoHeight,k=Math.min(1,720/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);g.drawImage(video,0,0,c.width,c.height);
      const d=g.getImageData(0,0,c.width,c.height);const r=jsQR(d.data,c.width,c.height,{inversionAttempts:'dontInvert'});if(r&&r.data&&/YD[12]-/.test(r.data)){stopScan();onCode(r.data);return}}
    scanRAF=requestAnimationFrame(tick)};
  scanRAF=requestAnimationFrame(tick);return true;
}

