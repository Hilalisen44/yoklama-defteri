/* ================= olaylar ================= */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-tab],[data-act]');if(!el||el.closest('#dlgForm')&&!el.dataset.act)return;
  if(el.dataset.tab){show(el.dataset.tab);return}
  const a=el.dataset.act,t0=today();
  if(ACTIONS[a]){ACTIONS[a](el,e);return}
  switch(a){
    case 'welcome':openWelcome();break;
    case 'copyLink':copyText(el.dataset.l).then(ok=>toast(ok?t('Link kopyalandı. Şimdi Safari ya da Chrome’u açıp adres çubuğuna yapıştır.'):t('Kopyalanamadı, metni elle seç')));break;
    case 'apkTap':apkTapped=true;openSet.add('inst-help');setTimeout(renderInstall,300);break;
    case 'installOff':try{localStorage.setItem('yd-install-off','1')}catch(e){}renderInstall();break;
    case 'detail':openDetail(courseById(el.dataset.c));break;
    case 'whatsNew':openNews();break;
    case 'introNext':openIntro(Number(el.dataset.s));break;
    case 'newCourse':openCourse();break;
    case 'editCourse':openCourse(courseById(el.dataset.c));break;
    case 'newEvent':openEvent();break;
    case 'addDay':openDay(courseById(el.dataset.c));break;
    case 'mark':{const snap=JSON.stringify(S),k=recKey(el.dataset.c,el.dataset.d,el.dataset.s);S.log=S.log.filter(l=>recKey(l.courseId,l.date,l.slotStart)!==k);
      const mc=courseById(el.dataset.c);S.log.push({id:uid(),courseId:el.dataset.c,date:el.dataset.d,slotStart:el.dataset.s,hours:Number(el.dataset.h),status:el.dataset.st,kind:mc?slotKind(mc,el.dataset.d,el.dataset.s):'t'});haptic();
      const msg={present:t('Derse girdin'),absent:t('Devamsızlık yazıldı'),excused:t('Raporlu yazıldı'),cancelled:t('Ders yapılmadı olarak işaretlendi')}[el.dataset.st];
      const card=el.closest('.pend');if(card&&!reduceMotion()){card.classList.add('leaving');setTimeout(()=>commit(msg,snap),170)}else commit(msg,snap);break}
    case 'more':el.closest('.marks').classList.toggle('open');break;
    case 'allPresent':{const snap=JSON.stringify(S),P=pending();P.forEach(({c,s,date})=>S.log.push({id:uid(),courseId:c.id,date,slotStart:s.start,hours:s.hours,status:'present',kind:s.kind||'t'}));haptic();showAllPending=false;commit(t('{n} derse geldin olarak işaretlendi',{n:P.length}),snap);break}
    case 'togglePending':showAllPending=!showAllPending;renderToday();break;
    case 'undo':{const snap=JSON.stringify(S);S.log=S.log.filter(l=>l.id!==el.dataset.id);commit(t('Kayıt silindi'),snap);break}
    case 'delEvent':{const snap=JSON.stringify(S);S.events=S.events.filter(x=>x.id!==el.dataset.id);commit(t('Silindi'),snap);break}
    case 'toggleDone':{const ev=S.events.find(x=>x.id===el.dataset.id);if(ev){ev.done=!ev.done;commit(ev.done?t('Tamamlandı'):t('Geri alındı'))}break}
    case 'evFilter':evFilter=el.dataset.f;renderEvents();break;
    case 'progView':progView=el.dataset.v;renderProgram();break;
    case 'theme':S.settings.theme=el.dataset.v;commit();break;
    case 'fs':S.settings.fs=el.dataset.v;commit();break;
    case 'lang':S.settings.lang=el.dataset.v;commit();break;
    case 'shareCode':if(!S.courses.length){toast(t('Önce ders ekle'));break}openShare();break;
    case 'importCode':openImport();break;
    case 'backupOut':openBackupText(true);break;
    case 'backupIn':openBackupText(false);break;
    case 'backupFile':backupFile();break;
    case 'newTerm':openNewTerm();break;
    case 'delArchive':delArchive=el.dataset.id;renderSettings();break;
    case 'delArchiveNo':delArchive=null;renderSettings();break;
    case 'delArchiveYes':S.archive=S.archive.filter(x=>x.id!==el.dataset.id);delArchive=null;commit(t('Silindi'));break;
    case 'addHoliday':{const from=$('#hFrom').value;if(!from){toast(t('Başlangıç tarihini seç'));break}let to=$('#hTo').value||from;if(to<from)to=from;
      S.holidays.push({id:uid(),n:$('#hName').value.trim()||t('Okul tatili'),from,to});commit(t('Tatil eklendi. O günlerdeki dersler devamsızlığa yazılmaz'));break}
    case 'delHoliday':{const snap=JSON.stringify(S);S.holidays=S.holidays.filter(h=>h.id!==el.dataset.id);commit(t('Tatil silindi'),snap);break}
    case 'askNotif':try{window.YoklamaApp.requestNotif()}catch(err){}break;
    case 'startTimer':{const id=$('#tmCourse').value;if(!id)break;S.timer={courseId:id,startedAt:Date.now()};commit();break}
    case 'stopTimer':{if(!S.timer)break;const mins=Math.round((Date.now()-S.timer.startedAt)/60000);const cid=S.timer.courseId;S.timer=null;
      if(mins<1){commit(t('En az 1 dakika çalışmalısın'));break}S.study.push({id:uid(),courseId:cid,date:t0,mins});commit(t('{m} dk çalışma kaydedildi',{m:mins}));break}
    case 'addStudy':{const id=$('#smCourse').value,m=Math.round(Number($('#smMins').value)||0);if(!id||m<1){toast(t('En az 1 dakika çalışmalısın'));break}S.study.push({id:uid(),courseId:id,date:t0,mins:Math.min(600,m)});commit(t('{m} dk çalışma kaydedildi',{m}));break}
    case 'addNote':{const c=courseById(el.dataset.c),ta=$('#nt-'+c.id),txt=ta.value.trim();if(!txt){toast(t('Boş not eklenemez'));break}c.notes.push({id:uid(),text:txt,date:t0});openSet.add('n-'+c.id);commit(t('Not eklendi'));break}
    case 'delNote':{const snap=JSON.stringify(S),c=courseById(el.dataset.c);c.notes=c.notes.filter(x=>x.id!==el.dataset.n);commit(t('Not silindi'),snap);break}
    case 'viewPhoto':{const c=courseById(el.dataset.c),n=c&&c.notes.find(x=>x.id===el.dataset.n);if(n)viewPhoto(c,n);break}
    case 'resetAsk':resetAsk=true;renderSettings();break;
    case 'resetNo':resetAsk=false;renderSettings();break;
    case 'resetYes':{resetAsk=false;const st=S.settings;S=blank();S.settings=st;commit(t('Tüm veriler silindi'));break}
    case 'loadSample':{const st=S.settings;S=sample();S.settings=st;commit(t('Örnek veriler yüklendi'));break}
    case 'examMode':S.settings.examMode=!S.settings.examMode;showAllPending=false;commit(S.settings.examMode?t('Sınav modu açık'):t('Sınav modu kapandı'));if(current!=='bugun')show('bugun');break;
    case 'backupLater':S.backupSnooze=Date.now()+7*864e5;commit(t('Bir hafta sonra yeniden hatırlatırım'));break;
    case 'startTimerFor':if(!S.timer&&courseById(el.dataset.c)){S.timer={courseId:el.dataset.c,startedAt:Date.now()};commit()}break;
    case 'evView':evView=el.dataset.v;renderEvents();break;
    case 'calNav':{const [y,m]=(calMonth||t0.slice(0,7)).split('-').map(Number),d=new Date(y,m-1+Number(el.dataset.d),1);calMonth=d.getFullYear()+'-'+pad(d.getMonth()+1);calDay=null;renderEvents();break}
    case 'calDay':calDay=el.dataset.d;renderEvents();break;
    case 'addComp':{const c=courseById(el.dataset.c);if(!c)break;const i=c.comps.findIndex(x=>x.fin);c.comps.splice(i<0?c.comps.length:i,0,{id:uid(),n:t('Ödev'),w:Math.max(0,100-totalW(c)),v:null});commit(t('Not eklendi. Ağırlıkları toplam 100 olacak şekilde düzenle.'));break}
    case 'delComp':{const c=courseById(el.dataset.c);if(!c)break;if(c.comps.length<=1){toast(t('En az bir not kalmalı'));break}const snap=JSON.stringify(S);c.comps=c.comps.filter(x=>x.id!==el.dataset.x);if(!finComp(c))c.but=null;commit(t('Silindi'),snap);break}
    case 'report':openReport();break;
    case 'printReport':printReport();break;
    case 'csv':exportCsv();break;
    case 'acadTerm':{const a=acadTerm(S.settings.acad);if(!a)break;const snap=JSON.stringify(S);S.term.start=a.start;S.term.weeks=a.weeks;S.term.name=a.name;commit(t('Dönem tarihleri ayarlandı: {n}',{n:a.name}),snap);break}
    case 'addAcad':{const from=$('#aFrom').value,n=$('#aName').value.trim();if(!from){toast(t('Başlangıç tarihini seç'));break}if(!n){toast(t('Açıklama yaz'));$('#aName').focus();break}let to=$('#aTo').value||from;if(to<from)to=from;
      S.acad.push({id:uid(),n,from,to,kind:$('#aExam').checked?'exam':'info'});commit(t('Eklendi'));break}
    case 'delAcad':{const snap=JSON.stringify(S);S.acad=S.acad.filter(x=>x.id!==el.dataset.id);commit(t('Silindi'),snap);break}
    case 'install':if(installEvt){installEvt.prompt();installEvt=null;renderSettings()}break;
  }
});
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.key){d.open?openSet.add(d.dataset.key):openSet.delete(d.dataset.key)}},true);
document.addEventListener('change',e=>{
  const el=e.target;
  for(const f of CHANGES)if(f(el)===true)return;if(el.closest('#dlgForm')&&!el.dataset.comp&&!el.dataset.but&&!el.dataset.finsel&&!el.dataset.comptpl&&!el.dataset.credit&&!el.dataset.photoFor)return;
  if(el.dataset.comp){const c=courseById(el.dataset.c),x=c&&c.comps.find(y=>y.id===el.dataset.x);if(!x)return;const f=el.dataset.comp;
    if(f==='n')x.n=el.value.trim().slice(0,30)||x.n;else if(f==='w')x.w=Math.min(100,Math.max(0,Number(el.value)||0));else{let v=num(el.value);if(v!=null)v=Math.min(100,Math.max(0,v));x.v=v}
    commit(f==='v'?t('Not kaydedildi'):t('Kaydedildi'));return}
  if(el.dataset.but){const c=courseById(el.dataset.but);if(!c)return;let v=num(el.value);if(v!=null)v=Math.min(100,Math.max(0,v));c.but=v;commit(t('Not kaydedildi'));return}
  if(el.dataset.finsel){const c=courseById(el.dataset.finsel);if(!c)return;c.comps.forEach(x=>{delete x.fin;if(x.id===el.value)x.fin=true});if(!finComp(c))c.but=null;commit(t('Kaydedildi'));return}
  if(el.dataset.comptpl){const c=courseById(el.dataset.comptpl),i=el.value;if(!c||i==='')return;const snap=JSON.stringify(S),tp=COMP_TPL[Number(i)],old=c.comps;
    c.comps=tp[1].map(([n,w,fin])=>{const o=old.find(x=>x.n.toLocaleLowerCase('tr')===t(n).toLocaleLowerCase('tr'));return{id:uid(),n:t(n),w,v:o?o.v:null,...(fin?{fin:true}:{})}});
    if(!finComp(c))c.but=null;commit(t('Şablon uygulandı'),snap);return}
  if(el.id==='gpaTarget'){const v=num(String(el.value).replace(',','.'));S.settings.gpaTarget=v==null?null:Math.min(4,Math.max(0,v));commit(t('Kaydedildi'));return}
  if(el.id==='sAcad'){S.settings.acad=el.value;commit(t('Kaydedildi'));return}
  if(el.dataset.credit){const c=courseById(el.dataset.credit);if(!c)return;c.credit=Math.max(0,Number(el.value)||0);commit(t('Kaydedildi'));return}
  if(el.dataset.notif){S.settings.notif[el.dataset.notif]=el.checked;commit(t('Kaydedildi'));return}
  if(el.dataset.scale){const r=S.settings.scale[Number(el.dataset.scale)],p=Number(el.dataset.p);r[p]=p===0?el.value.trim().toUpperCase().slice(0,3)||r[0]:Number(el.value)||0;commit(t('Kaydedildi'));return}
  if(el.dataset.photoFor){const c=courseById(el.dataset.photoFor),f=el.files[0];if(!c||!f)return;
    shrinkImage(f).then(url=>{const id='ph-'+uid();return PDB.put(id,url).then(()=>{const ta=$('#nt-'+c.id);c.notes.push({id:uid(),text:ta?ta.value.trim():'',date:today(),photo:id});openSet.add('n-'+c.id);commit(t('Not eklendi'))})}).catch(()=>toast(t('Fotoğraf kaydedilemedi')));return}
  if(el.id==='restoreFile'){const f=el.files[0];if(!f)return;const fr=new FileReader();fr.onload=()=>{if(!restore(String(fr.result)))toast(t('Bu dosya geçerli bir yedek değil'))};fr.readAsText(f);return}
  const v=el.value,id=el.id,clamp=(x,a,b,d)=>Math.min(b,Math.max(a,Number(x)||d));
  const map={sName:()=>S.profile.name=v.trim(),sSchool:()=>S.profile.school=v.trim(),sTermName:()=>S.term.name=v.trim()||termName(S.term.start),sStart:()=>{if(v)S.term.start=v},sWeeks:()=>S.term.weeks=clamp(v,1,30,15),
    sPass:()=>S.settings.passAvg=clamp(v,0,100,0),sPassFull:()=>S.settings.passFull=clamp(v,0,100,0),sFinalMin:()=>S.settings.finalMin=clamp(v,0,100,0),sVizeW:()=>S.settings.vizeW=clamp(v,0,90,0),
    sExcused:()=>S.settings.countExcused=el.checked,sOfficial:()=>S.settings.official=el.checked};
  if(map[id]){map[id]();commit(t('Kaydedildi'))}
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;renderSettings()});
window.YoklamaBack=()=>{if(dlg.open){closeDlg();return true}if(current!=='bugun'){show('bugun');return true}return false};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){renderAll();nativeSync()}});

