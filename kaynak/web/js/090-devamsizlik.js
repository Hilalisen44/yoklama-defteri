/* ================= hesaplar: devamsızlık ================= */
const counts=st=>st==='absent'||(st==='excused'&&S.settings.countExcused);
const courseById=id=>S.courses.find(c=>c.id===id);
const hasLab=c=>!!c.lab;
const parts=c=>hasLab(c)?['t','u']:['t'];
const partName=k=>k==='u'?t('Uygulama'):t('Teori');
const pCfg=(c,k)=>k==='u'&&c.lab?c.lab:c;
const pSlots=(c,k)=>hasLab(c)?c.slots.filter(s=>(s.kind||'t')===k):c.slots;
function slotKind(c,date,start){if(!hasLab(c))return't';const wd=parse(date).getDay();const s=c.slots.find(x=>x.start===start&&x.day===wd)||c.slots.find(x=>x.start===start);return s&&s.kind==='u'?'u':'t'}
const logKind=(c,l)=>hasLab(c)?(l.kind==='u'||l.kind==='t'?l.kind:slotKind(c,l.date,l.slotStart)):'t';
const weekly=(c,k)=>(k?pSlots(c,k):c.slots).reduce((a,s)=>a+Number(s.hours||0),0);
function pAllow(c,k){return Number(pCfg(c,k).absMax)||0}
function pUnitKey(c,k){return pCfg(c,k).absUnit==='saat'?'saat':'ders'}
function pUnit(c,k){return pUnitKey(c,k)==='saat'?t('saat'):t('ders')}
function pCost(c,k,hours){return pUnitKey(c,k)==='saat'?Number(hours)||1:1}
function pUsed(c,k){return S.log.reduce((a,l)=>a+(l.courseId===c.id&&counts(l.status)&&logKind(c,l)===k?pCost(c,k,l.hours):0),0)}
function pOneWeek(c,k){const sl=pSlots(c,k);return pUnitKey(c,k)==='saat'?sl.reduce((a,s)=>a+s.hours,0)||1:Math.max(1,sl.length)}
function pStatus(c,k){
  const a=pAllow(c,k),u=pUsed(c,k),left=a-u;let r;
  if(left<0)r={k:'bad',t:t('Sınırı aştın')};else if(left===0)r={k:'bad',t:t('Hakkın bitti')};
  else if(left<=pOneWeek(c,k))r={k:'warn',t:t('Son hakkın')};else if(a&&u/a>=.5)r={k:'warn',t:t('Dikkat')};else r={k:'ok',t:t('Rahat')};
  return{...r,left,part:k,a,u};
}
const rankK={bad:0,warn:1,ok:2};
function status(c){return parts(c).map(k=>pStatus(c,k)).sort((x,y)=>rankK[x.k]-rankK[y.k]||x.left-y.left)[0]}
const allowance=(c,k)=>pAllow(c,k||status(c).part);
const used=(c,k)=>pUsed(c,k||status(c).part);
const unit=(c,k)=>pUnit(c,k||status(c).part);
const oneWeek=(c,k)=>pOneWeek(c,k||status(c).part);
const leftText=(c,left,k)=>left<0?t('{n} {u} fazla',{n:-left,u:unit(c,k)}):t('{n} {u} hakkın kaldı',{n:left,u:unit(c,k)});
/* Bir sonraki derse gelmezse ne olur */
function skipText(c,slot){
  const k=hasLab(c)?(slot.kind||'t'):'t',st=pStatus(c,k),after=st.left-pCost(c,k,slot.hours),u=pUnit(c,k);
  if(st.left<0)return{k:'bad',t:t('Sınırı zaten aştın, bu derse mutlaka gel.')};
  if(after<0)return{k:'bad',t:t('Gelmezsen sınırı aşarsın.')};
  if(after===0)return{k:'warn',t:t('Gelmezsen hakkın biter.')};
  return{k:after<=pOneWeek(c,k)?'warn':'ok',t:t('Gelmezsen {n} {u} hakkın kalır.',{n:after,u})};
}
/* Birim dönüştürücü: hoca hakkı ders, hafta, saat ya da yüzde olarak söyleyebilir */
function convertAbs(v,u,sessions,hours,weeks){
  v=Math.max(0,Number(v)||0);sessions=Math.max(1,sessions||1);const per=Math.max(1,hours||sessions)/sessions,total=sessions*weeks;
  let ders=null,saat=null;
  if(u==='ders')ders=Math.round(v);else if(u==='hafta')ders=Math.round(v*sessions);else if(u==='yuzde')ders=Math.floor(total*v/100);else saat=Math.round(v);
  if(saat!=null)return{absMax:saat,absUnit:'saat',eq:{ders:Math.floor(saat/per),hafta:Math.floor(saat/per/sessions),saat,yuzde:Math.round(saat/(per*total)*100)}};
  return{absMax:ders,absUnit:'ders',eq:{ders,hafta:Math.floor(ders/sessions),saat:Math.round(ders*per),yuzde:total?Math.round(ders/total*100):0}};
}
function termWeek(){return Math.floor(diffDays(S.term.start,today())/7)+1}
function termEnd(){return addDays(S.term.start,S.term.weeks*7-1)}
const recKey=(cid,date,start)=>cid+'|'+date+'|'+start;
function pending(){
  const t0=today(),have=new Set(S.log.map(l=>recKey(l.courseId,l.date,l.slotStart)));
  let from=S.term.start,to=addDays(t0,-1);if(to>termEnd())to=termEnd();
  const out=[];
  for(let d=from;d<=to;d=addDays(d,1)){const wd=parse(d).getDay();
    S.courses.forEach(c=>c.slots.forEach(s=>{if(s.day===wd&&!have.has(recKey(c.id,d,s.start))&&!holidayFor(d,s.start))out.push({c,s,date:d})}))}
  return out.sort((a,b)=>b.date.localeCompare(a.date)||a.s.start.localeCompare(b.s.start));
}

