let showAllPending=false;
const toMin=x=>{const [a,b]=String(x).split(':').map(Number);return a*60+b};
function art(kind){
  const box=(x,y,f)=>`<rect x="${x}" y="${y}" width="14" height="14" rx="3" fill="${f?'var(--accent)':'none'}" stroke="var(--accent)" stroke-width="2"/>`;
  if(kind==='qr')return `<svg class="art" viewBox="0 0 120 90" aria-hidden="true"><rect x="22" y="6" width="76" height="78" rx="12" fill="var(--paper)" stroke="var(--line)" stroke-width="2"/>${[[34,18],[70,18],[34,54]].map(([x,y])=>`<rect x="${x}" y="${y}" width="18" height="18" rx="3" fill="none" stroke="var(--ink)" stroke-width="3"/><rect x="${x+6}" y="${y+6}" width="6" height="6" fill="var(--ink)"/>`).join('')}<rect x="70" y="56" width="6" height="6" fill="var(--accent)"/><rect x="80" y="64" width="6" height="6" fill="var(--accent)"/><rect x="70" y="72" width="6" height="6" fill="var(--accent)"/><rect x="58" y="44" width="6" height="6" fill="var(--ink)"/></svg>`;
  if(kind==='buttons')return `<svg class="art" viewBox="0 0 120 90" aria-hidden="true"><rect x="10" y="14" width="100" height="62" rx="12" fill="var(--paper)" stroke="var(--line)" stroke-width="2"/><rect x="20" y="24" width="56" height="8" rx="4" fill="var(--ink)" opacity=".75"/><rect x="20" y="48" width="38" height="18" rx="6" fill="var(--ok-soft)"/><rect x="62" y="48" width="38" height="18" rx="6" fill="var(--bad-soft)"/><path d="M31 57l4 4 8-8" stroke="var(--ok)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M76 52l8 8m0-8l-8 8" stroke="var(--bad)" stroke-width="3" stroke-linecap="round"/></svg>`;
  if(kind==='calm')return `<svg class="art" viewBox="0 0 120 90" aria-hidden="true"><circle cx="60" cy="42" r="26" fill="var(--accent-soft)"/><path d="M40 70h40" stroke="var(--line)" stroke-width="4" stroke-linecap="round"/><path d="M48 44c4 5 20 5 24 0" stroke="var(--accent)" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="36" r="3" fill="var(--accent)"/><circle cx="70" cy="36" r="3" fill="var(--accent)"/></svg>`;
  return `<svg class="art" viewBox="0 0 120 90" aria-hidden="true"><rect x="24" y="8" width="72" height="76" rx="10" fill="var(--paper)" stroke="var(--line)" stroke-width="2"/><rect x="24" y="8" width="10" height="76" rx="5" fill="var(--accent-soft)"/>${box(44,22,1)}${box(62,22,1)}${box(80,22,0)}${box(44,44,1)}${box(62,44,0)}${box(80,44,0)}<path d="M44 72h38" stroke="var(--line)" stroke-width="4" stroke-linecap="round"/></svg>`;
}
function nextClass(){
  const now=new Date(),mins=now.getHours()*60+now.getMinutes(),t0=today();
  for(let i=0;i<8;i++){const d=addDays(t0,i);if(d<S.term.start||d>termEnd())continue;
    for(const x of slotsOn(d)){if(x.hol)continue;const st=toMin(x.s.start),en=st+x.s.hours*50;if(i===0&&en<=mins)continue;
      return{...x,date:d,i,inClass:i===0&&st<=mins,inMin:i===0?st-mins:null}}}
  return null;
}
function whenText(n){
  if(n.inClass)return t('Şu an derstesin');
  if(n.i===0)return n.inMin<60?t('{m} dk sonra',{m:Math.max(1,n.inMin)}):t('{h} saat sonra',{h:Math.round(n.inMin/60)});
  if(n.i===1)return t('Yarın {t}',{t:n.s.start});
  return `${NM().days[parse(n.date).getDay()]} ${n.s.start}`;
}
const shortLeft=(c,left)=>left<0?t('{n} fazla',{n:-left}):left===0?t('Hak bitti'):t('{n} hak kaldı',{n:left});
function miniTicks(c,k){k=k||status(c).part;const a=pAllow(c,k),u=pUsed(c,k);let s='';for(let i=0;i<Math.max(a,u);i++)s+=`<i class="${i<u?(i<a?'u':'o'):''}"></i>`;return `<span class="mticks" aria-hidden="true">${s}</span>`}
const partTag=(c,k)=>hasLab(c)?`<span class="ptag">${partName(k)}</span>`:'';
const daysWord=n=>n===0?t('bugün'):n===1?t('yarın'):t('{n} gün sonra',{n});
function backupDue(){
  if(S.isSample||!S.courses.length||S.log.length<10)return false;
  const now=Date.now();if(S.backupSnooze&&S.backupSnooze>now)return false;
  return !S.lastBackup||now-S.lastBackup>21*864e5;
}
function weekCard(compact){
  const ws=weekStart(today()),L=weekLoad(ws),N=weekLoad(addDays(ws,7));
  if(!L.evs.length&&!L.acad.length&&!N.exams.length)return'';
  const line=(X)=>{const p=[];if(X.exams.length)p.push(t('{n} sınav',{n:X.exams.length}));if(X.dues.length)p.push(t('{n} teslim',{n:X.dues.length}));return p.join(', ')};
  let h=`<div class="sheet weekload ${L.exams.length+L.dues.length>=3||L.conflicts.length?'busy':''}"><div class="row between"><h3>${t('Bu hafta')}</h3>${L.evs.length?`<span class="chip ${L.exams.length+L.dues.length>=3?'warn':'info'}">${line(L)}</span>`:''}</div>`;
  if(L.acad.length)h+=`<div class="small"><strong>${esc(L.acad[0].n)}</strong></div>`;
  if(L.busiest)h+=`<div class="small">${t('En yoğun günün {d}: {n} iş',{d:NM().days[parse(L.busiest.date).getDay()],n:L.busiest.n})}</div>`;
  [...L.conflicts,...N.conflicts].forEach(x=>{const ca=courseById(x.a.courseId),cb=courseById(x.b.courseId),na=ca?ca.name:x.a.title,nb=cb?cb.name:x.b.title;
    h+=`<div class="small ${x.same?'bad-t':'warn-t'}">${x.same?t('Çakışma: {a} ve {b} aynı gün saat {t} ({d}).',{a:esc(na),b:esc(nb),t:x.a.time,d:relDate(x.a.date)}):t('Aynı gün iki sınav: {a} ve {b} ({d}).',{a:esc(na),b:esc(nb),d:relDate(x.a.date)})}</div>`});
  if(!compact&&N.evs.length)h+=`<div class="small muted">${t('Gelecek hafta: {x}',{x:line(N)||t('{n} iş',{n:N.evs.length})})}</div>`;
  return h+`</div>`;
}
function renderToday(){
  const t0=today();$('#today').textContent=fmtDate(t0);
  const wk=termWeek(),inTerm=wk>=1&&wk<=S.term.weeks,P=pending(),slots=slotsOn(t0);
  const todayCount=slots.filter(x=>!x.hol).length,risky=S.courses.filter(c=>status(c).k!=='ok').length;
  const nh=upcomingHolidays(1)[0],ew=examWeekNow(),nw=nextExamWeek();
  const exam=S.settings.examMode;
  /* Kapak: etikette ad, okul ve dönemin haftaları; altında günün sayıları */
  const W=S.term.weeks,cells=Array.from({length:W},(x,i)=>`<i class="${i+1<wk?'g':i+1===wk?'n':''}"></i>`).join('');
  let h=`<div class="cover"><div class="etiket">
      <div class="et-ad">${S.profile.name?esc(S.profile.name):t('Yoklama Defteri')}</div>
      ${S.profile.school?`<div class="et-okul">${esc(S.profile.school)}</div>`:''}
      <div class="et-donem"><span>${esc(S.term.name)}</span><span>${inTerm?t('{w}. hafta / {n}',{w:wk,n:W}):wk<1?t('Dönem başlamadı'):t('Dönem bitti')}</span></div>
      <div class="et-hafta" style="--n:${W}" role="img" aria-label="${inTerm?t('{w} haftalık dönemin {r} haftası kaldı.',{w:W,r:W-wk}):''}">${cells}</div></div>`+
    `<div class="cv-nums"><div><b>${todayCount}</b><span>${t('Bugünkü ders')}</span></div><div><b>${P.length}</b><span>${t('Bekleyen yoklama')}</span></div><div><b>${risky}</b><span>${t('Riskli ders')}</span></div></div>`+
    (ew?`<div class="cv-note"><strong>${esc(ew.n)}</strong> · ${t('son gün {d}',{d:fmtDate(ew.to)})}</div>`:nw&&diffDays(t0,nw.from)<=30?`<div class="cv-note">${t('{n} başlıyor: {w}',{n:`<strong>${esc(nw.n)}</strong>`,w:daysWord(diffDays(t0,nw.from))})}</div>`:'')+
    (nh?`<div class="cv-note">${t('Sıradaki tatil: {n}, {when} ({d})',{n:`<strong>${esc(nh.n)}</strong>`,when:daysWord(diffDays(t0,nh.from)),d:rangeText(nh)})}</div>`:'')+
    `<button class="sc-btn" data-act="examMode" aria-pressed="${exam}">${exam?t('Sınav modundan çık'):t('Sınav modu')}</button></div>`;
  if(!S.courses.length){
    h+=`<div class="sheet empty">${art()}<h3>${t('Henüz ders eklemedin')}</h3><p>${t('Ders programını gir ya da bir sınıf arkadaşının program kodunu yükle.')}</p><div class="row" style="justify-content:center"><button class="primary" data-act="newCourse">${t('Ders ekle')}</button><button data-act="importCode">${t('Kod yükle')}</button></div></div>`;
    $('#v-bugun').innerHTML=h;updBadge(0);return;
  }
  if(!exam&&ew)h+=`<div class="notice"><span>${t('Sınav haftasındasın. Sınav modu yaklaşan sınavları ve çalışma sayacını öne çıkarır.')}</span><button class="primary sm" data-act="examMode">${t('Sınav moduna geç')}</button></div>`;
  if(backupDue())h+=`<div class="notice warnbox"><span><strong>${t('Yedek al')}</strong> · ${S.lastBackup?t('Son yedeğin {n} gün önce.',{n:Math.floor((Date.now()-S.lastBackup)/864e5)}):t('Hiç yedek almadın.')} ${t('Verilerin yalnızca bu telefonda; telefon bozulursa kaybolur.')}</span><div class="row"><button class="primary sm" data-act="${canSaveFile()?'backupFile':'backupOut'}">${t('Şimdi yedekle')}</button><button class="ghost sm" data-act="backupLater">${t('Sonra')}</button></div></div>`;
  if(exam){$('#v-bugun').innerHTML=h+examModeHtml(P,slots);updBadge(P.length);tickTimer();return}
  const nx=nextClass();
  if(nx){const k=hasLab(nx.c)?nx.s.kind:'t',st=pStatus(nx.c,k),e=nx.inClass&&S.log.find(l=>l.courseId===nx.c.id&&l.date===nx.date&&l.slotStart===nx.s.start),sk=skipText(nx.c,nx.s);
    h+=`<div class="sheet next" style="--c:${col(nx.c.color)}"><div class="row between"><span class="label">${t('Sıradaki ders')}</span><span class="chip info">${whenText(nx)}</span></div>
      <div class="slot"><div class="time">${esc(nx.s.start)}<small>${t('{n} saat',{n:nx.s.hours})}</small></div><div class="body"><h3>${esc(nx.c.name)} ${partTag(nx.c,k)}</h3><div class="muted small">${nx.c.room?esc(nx.c.room)+' · ':''}<span class="${st.k==='ok'?'':'warn-t'}">${leftText(nx.c,st.left,k)}</span></div>
      ${!e?`<div class="skip ${sk.k}">${sk.t}</div>`:''}
      ${nx.inClass?(e?`<div class="row"><span class="chip ${stChip(e.status)}">${t(STATUS[e.status])}</span><button class="ghost sm" data-act="undo" data-id="${e.id}">${t('Geri al')}</button></div>`:marks(nx.c.id,nx.date,nx.s.start,nx.s.hours)):''}</div></div></div>`}
  if(P.length){
    h+=`<div class="sheet pendbox"><button class="pendrow" data-act="togglePending" aria-expanded="${showAllPending}"><span><strong>${t('{n} bekleyen yoklama',{n:P.length})}</strong><span class="muted small">${t('Geçmiş günlerde işaretlemediğin dersler')}</span></span><span class="chev">${showAllPending?t('Kapat'):t('Tamamla')}</span></button>`;
    if(showAllPending)h+=`<div>`+P.slice(0,30).map(({c,s,date})=>`<div class="pend" style="--c:${col(c.color)}"><div class="row between"><div class="row"><span class="dot"></span><strong>${esc(c.name)}</strong>${partTag(c,s.kind)}</div><span class="muted small">${relDate(date)} · <span class="num">${esc(s.start)}</span></span></div>${marks(c.id,date,s.start,s.hours)}</div>`).join('')+`</div><button class="sm" data-act="allPresent">${t('Kalanların hepsine geldim')}</button>`;
    h+=`</div>`}
  h+=weekCard(true);
  const rest=slots.filter(x=>!(nx&&nx.i===0&&x.c.id===nx.c.id&&x.s.start===nx.s.start&&nx.inClass));
  if(slots.length&&slots.every(x=>x.hol))h+=`<div class="sheet empty">${art('calm')}<h3>${t('Bugün tatil')}</h3><p>${t('{n}. Bugünkü dersler devamsızlığa yazılmaz.',{n:esc(slots[0].hol)})}</p></div>`;
  else if(!slots.length){const day=parse(t0).getDay();let next='';for(let i=1;i<=7;i++){const d=(day+i)%7;if(S.courses.some(c=>c.slots.some(s=>s.day===d))){next=NM().days[d];break}}
    h+=`<div class="sheet empty">${art('calm')}<h3>${t('Bugün dersin yok')}</h3><p>${next?t('Sıradaki ders günün: {d}.',{d:next}):''}</p></div>`}
  else if(rest.length){h+=`<h2>${t('Bugünkü dersler')}</h2><div class="list">`+rest.map(({c,s,hol})=>{
      const k=hasLab(c)?s.kind:'t',e=S.log.find(l=>l.courseId===c.id&&l.date===t0&&l.slotStart===s.start),st=pStatus(c,k),past=toMin(s.start)<=new Date().getHours()*60+new Date().getMinutes();
      const act=hol&&!e?`<div class="row"><span class="chip info">${t('Tatil · {n}',{n:esc(hol)})}</span></div>`:e?`<div class="row"><span class="chip ${stChip(e.status)}">${t(STATUS[e.status])}${counts(e.status)?' · '+t('{n} {u} yazıldı',{n:pCost(c,k,e.hours),u:pUnit(c,k)}):''}</span><button class="ghost sm" data-act="undo" data-id="${e.id}">${t('Geri al')}</button></div>`:past?marks(c.id,t0,s.start,s.hours):`<div class="skip ${skipText(c,s).k}">${skipText(c,s).t}</div>`;
      return `<div class="sheet slot" style="--c:${col(c.color)}"><div class="time">${esc(s.start)}<small>${t('{n} saat',{n:s.hours})}</small></div><div class="body"><div class="row between"><h3>${esc(c.name)} ${partTag(c,k)}</h3><span class="chip ${st.k}">${st.t}</span></div><div class="muted small">${c.room?esc(c.room)+' · ':''}${leftText(c,st.left,k)}</div>${act}</div></div>`}).join('')+`</div>`}
  const rk=[];S.courses.forEach(c=>parts(c).forEach(k=>{const st=pStatus(c,k);if(st.k!=='ok')rk.push({c,k,st})}));rk.sort((a,b)=>rankK[a.st.k]-rankK[b.st.k]||a.st.left-b.st.left);
  if(rk.length)h+=`<div class="sheet"><h3>${t('Dikkat etmen gereken dersler')}</h3><div class="risks">`+rk.map(x=>`<button class="risk" style="--c:${col(x.c.color)}" data-act="detail" data-c="${x.c.id}"><span class="dot"></span><span class="rname">${esc(x.c.name)}${hasLab(x.c)?' · '+partName(x.k):''}${miniTicks(x.c,x.k)}</span><span class="chip ${x.st.k}">${shortLeft(x.c,x.st.left)}</span></button>`).join('')+`</div></div>`;
  const up=S.events.filter(e=>e.date>=t0&&!e.done).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,3);
  if(up.length)h+=`<div class="sheet"><div class="row between"><h3>${t('Yaklaşanlar')}</h3><button class="ghost sm" data-tab="takvim">${t('Tümü')}</button></div>`+up.map(eventRow).join('')+`</div>`;
  $('#v-bugun').innerHTML=h;updBadge(P.length);
}
/* Sınav modu: yalnızca yaklaşan sınavlar, çalışma sayacı ve bugünün dersleri */
function examModeHtml(P,slots){
  const t0=today(),ws=weekStart(t0),ex=S.events.filter(e=>!e.done&&e.date>=t0&&(e.type==='sinav'||e.type==='quiz')).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,6);
  const studied=id=>S.study.filter(x=>x.courseId===id&&x.date>=ws).reduce((a,x)=>a+x.mins,0);
  let h=`<div class="sheet"><h2>${t('Yaklaşan sınavlar')}</h2>`;
  h+=ex.length?`<div class="exlist">`+ex.map(e=>{const c=courseById(e.courseId),n=diffDays(t0,e.date),gi=c?gradeInfo(c):null;
    return `<div class="exrow" style="--c:${col(c?c.color:0)}"><div class="exday ${n<=2?'soon':''}"><b>${n===0?'!':n}</b><span>${n===0?t('bugün'):t('gün')}</span></div>
      <div><strong>${esc(c?c.name:e.title)}</strong><div class="muted small">${t(TYPES[e.type])}${e.title&&c?' · '+esc(e.title):''} · ${fmtDate(e.date)}${e.time?' · '+esc(e.time):''}</div>
      ${c?`<div class="small">${t('Bu hafta çalıştığın: {d}',{d:dur(studied(c.id))||'0'})}${gi&&gi.s?' · '+esc(gi.s):''}</div>`:''}</div>
      ${c&&!S.timer?`<button class="sm primary" data-act="startTimerFor" data-c="${c.id}">${t('Çalış')}</button>`:''}</div>`}).join('')+`</div>`:`<p class="muted small">${t('Yaklaşan sınav eklenmemiş. Sınav/Çalışma sekmesinden ekleyebilirsin.')}</p>`;
  h+=`</div>`;
  if(S.timer){const c=courseById(S.timer.courseId);h+=`<div class="sheet"><div class="row between"><div><div class="label">${t('Çalışıyorsun: {c}',{c:esc(c?c.name:'')})}</div><div class="clock tmr" data-start="${S.timer.startedAt}">00:00</div></div><button class="primary" data-act="stopTimer">${t('Durdur')}</button></div></div>`}
  h+=weekCard(false);
  const live=slots.filter(x=>!x.hol);
  if(live.length)h+=`<div class="sheet"><h3>${t('Bugünkü dersler')}</h3>`+live.map(({c,s})=>{const e=S.log.find(l=>l.courseId===c.id&&l.date===t0&&l.slotStart===s.start);
    return `<div class="row between compactrow"><span><span class="num">${esc(s.start)}</span> ${esc(c.name)}</span>${e?`<span class="chip ${stChip(e.status)}">${t(STATUS[e.status])}</span>`:`<span class="muted small">${shortLeft(c,pStatus(c,hasLab(c)?s.kind:'t').left)}</span>`}</div>`}).join('')+`</div>`;
  if(P.length)h+=`<div class="sheet"><button class="pendrow" data-act="examMode"><span><strong>${t('{n} bekleyen yoklama',{n:P.length})}</strong><span class="muted small">${t('Sınav modundan çıkınca tamamlayabilirsin')}</span></span><span class="chev">${t('Tamamla')}</span></button></div>`;
  return h;
}
function updBadge(n){const b=$('#pendBadge');if(b){b.hidden=!n;b.textContent=n>99?'99+':n}}

