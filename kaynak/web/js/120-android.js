/* ================= Android köprüsü: bildirim ve widget ================= */
let syncTimer=0;
function nativeSync(){if(!IS_APP)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>{try{if(window.YoklamaApp.updateWidget)window.YoklamaApp.updateWidget(JSON.stringify(widgetData()))}catch(e){}try{if(window.YoklamaApp.schedule)window.YoklamaApp.schedule(JSON.stringify(notifPlan()))}catch(e){}},400)}
function slotsOn(date){const wd=parse(date).getDay(),out=[];S.courses.forEach(c=>c.slots.forEach(s=>{if(s.day===wd)out.push({c,s,hol:holidayFor(date,s.start)})}));return out.sort((a,b)=>a.s.start.localeCompare(b.s.start))}
function widgetData(){
  const days={},t0=today();
  for(let i=0;i<8;i++){const d=addDays(t0,i),sl=slotsOn(d).filter(x=>!x.hol);
    const lines=sl.slice(0,4).map(({c,s})=>{const st=pStatus(c,hasLab(c)?s.kind:'t');return `${s.start}  ${c.name}  ·  ${st.left<0?t('Aşıldı'):t('{n} hak',{n:st.left})}`});
    const ev=S.events.filter(e=>!e.done&&e.date>=d).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
    if(ev){const n=diffDays(d,ev.date),c=courseById(ev.courseId);lines.push(`${t(TYPES[ev.type]||'Sınav')}: ${c?c.name:ev.title||''} · ${n===0?t('bugün'):n===1?t('yarın'):t('{n} gün sonra',{n})}`)}
    const hol=slotsOn(d).length&&slotsOn(d).every(x=>x.hol)?slotsOn(d)[0].hol:null;
    days[d]={t:hol?t('Bugün tatil'):sl.length?t('Bugün · {n} ders',{n:sl.length}):t('Bugün dersin yok'),b:(hol?hol+'\n':'')+lines.join('\n')};}
  return{days,fallback:{t:'Yoklama Defteri',b:t('Bekleyen yoklamalar')}};
}
function hashId(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)%2000000000}
function at(date,hhmm){const [h,m]=hhmm.split(':').map(Number);const d=parse(date);d.setHours(h,m,0,0);return d.getTime()}
function notifPlan(){
  const out=[],now=Date.now(),t0=today(),N=S.settings.notif;
  for(let i=0;i<10;i++){const d=addDays(t0,i);if(d<S.term.start||d>termEnd())continue;
    slotsOn(d).filter(x=>!x.hol).forEach(({c,s})=>{
      const k=hasLab(c)?s.kind:'t';
      if(N.end){const tm=at(d,addMin(s.start,s.hours*50+5));const done=S.log.some(l=>l.courseId===c.id&&l.date===d&&l.slotStart===s.start);
        if(tm>now&&!done)out.push({id:hashId('e'+c.id+d+s.start),t:tm,title:t('Yoklamayı işaretle'),text:t('{c} dersi bitti. Geldin mi?',{c:c.name}),
          mark:{c:c.id,d,s:s.start,h:s.hours,k},acts:[t('Geldim'),t('Gelmedim'),t('Ders yapılmadı')]})}
      if(N.risk){const st=pStatus(c,k);if(st.left>=0&&st.left<=pOneWeek(c,k)){const tm=at(d,addMin(s.start,-60));if(tm>now)out.push({id:hashId('r'+c.id+d+s.start),t:tm,title:t('Devamsızlık hakkın azaldı'),text:t('Bugün {c} var. Sadece {n} {u} hakkın kaldı.',{c:c.name,n:st.left,u:pUnit(c,k)})})}}
    })}
  if(N.exam)S.events.filter(e=>!e.done&&e.date>=t0).forEach(e=>{const c=courseById(e.courseId);const what=`${t(TYPES[e.type]||'Sınav')}${e.title?': '+e.title:''}`;
    const txt=t('{c} · saat {t}',{c:c?c.name:'',t:e.time||'—'});
    const tm1=at(addDays(e.date,-1),'20:00');if(tm1>now)out.push({id:hashId('x'+e.id),t:tm1,title:t('Yarın: {e}',{e:what}),text:txt});
    const tm2=at(e.date,'08:00');if(tm2>now)out.push({id:hashId('y'+e.id),t:tm2,title:t('Bugün: {e}',{e:what}),text:txt})});
  return out.sort((a,b)=>a.t-b.t).slice(0,60);
}
/* Bildirimdeki Geldim / Gelmedim düğmelerine basılanları uygulamaya al */
function pullMarks(){
  if(!IS_APP||!window.YoklamaApp.takeMarks)return;
  let arr=[];try{arr=JSON.parse(String(window.YoklamaApp.takeMarks()||'[]'))}catch(e){}
  if(!Array.isArray(arr)||!arr.length)return;
  let n=0;arr.forEach(m=>{if(!m||!courseById(m.c)||!STATUS[m.st])return;const k=recKey(m.c,m.d,m.s);
    S.log=S.log.filter(l=>recKey(l.courseId,l.date,l.slotStart)!==k);S.log.push({id:uid(),courseId:m.c,date:m.d,slotStart:m.s,hours:Number(m.h)||1,status:m.st,kind:m.k==='u'?'u':'t'});n++});
  if(n)commit(t('Bildirimden {n} yoklama kaydedildi',{n}));
}
window.YoklamaPullMarks=pullMarks;
let notifState=IS_APP&&window.YoklamaApp.notifStatus?String(window.YoklamaApp.notifStatus()):'unsupported';
window.YoklamaNotifResult=v=>{notifState=v?'granted':'denied';renderSettings();nativeSync()};
window.YoklamaResume=()=>{pullMarks();renderAll();nativeSync()};


