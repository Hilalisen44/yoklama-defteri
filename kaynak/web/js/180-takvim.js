let evFilter='all',evView='list',calMonth=null,calDay=null;
function eventRow(e){
  const n=diffDays(today(),e.date),c=courseById(e.courseId),done=e.done;
  const cls=done?'done':n<0?'past':n<=3?'soon':'';
  const canDone=e.type==='odev'||e.type==='proje';
  return `<div class="event ${done?'is-done':''}"><div class="daysleft ${cls}"><b>${done?'✓':n<0?'–':n===0?'!':n}</b><span>${done?t('bitti'):n<0?t('geçti'):n===0?t('bugün'):t('gün')}</span></div><div><strong>${t(TYPES[e.type]||'Sınav')}${e.title?': '+esc(e.title):''}</strong><div class="muted small">${c?esc(c.name)+' · ':''}${fmtDate(e.date)}${e.time?' · <span class="num">'+esc(e.time)+'</span>':''}</div></div><div class="row" style="gap:2px">${canDone?`<button class="ghost sm" data-act="toggleDone" data-id="${e.id}">${done?t('Geri al'):t('Bitti')}</button>`:''}<button class="ghost sm" data-act="delEvent" data-id="${e.id}">${t('Sil')}</button></div></div>`;
}
function dayItems(d){
  const ev=S.events.filter(e=>e.date===d),hol=holidayFor(d,'08:00'),ac=acadOn(d);
  return{ev,hol,ac};
}
function monthHtml(){
  const t0=today();if(!calMonth)calMonth=t0.slice(0,7);
  const [y,m]=calMonth.split('-').map(Number),first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),lead=(first.getDay()+6)%7;
  const n=NM();let g=`<div class="cal-head"><button class="ghost sm" data-act="calNav" data-d="-1" aria-label="${t('Önceki ay')}">‹</button><strong>${n.months[m-1]} ${y}</strong><button class="ghost sm" data-act="calNav" data-d="1" aria-label="${t('Sonraki ay')}">›</button></div>`;
  g+=`<div class="cal">`+[1,2,3,4,5,6,0].map(i=>`<span class="cal-dow">${n.short[i]}</span>`).join('');
  for(let i=0;i<lead;i++)g+=`<span></span>`;
  for(let dd=1;dd<=days;dd++){const d=`${y}-${pad(m)}-${pad(dd)}`,it=dayItems(d);
    const dots=it.ev.map(e=>`<i class="dot-${e.type}${e.done?' done':''}"></i>`).join('')+(it.hol?'<i class="dot-hol"></i>':'');
    g+=`<button class="cal-day ${d===t0?'is-today':''} ${d===calDay?'is-sel':''} ${it.ac.some(a=>a.kind==='exam')?'is-exam':''} ${it.hol?'is-hol':''}" data-act="calDay" data-d="${d}" aria-label="${fmtDate(d)}${it.ev.length?', '+it.ev.length+' '+t('iş'):''}"><span>${dd}</span><span class="cal-dots">${dots}</span></button>`}
  g+=`</div><div class="cal-legend small muted"><span><i class="dot-sinav"></i>${t('Sınav')}</span><span><i class="dot-odev"></i>${t('Ödev ve proje')}</span><span><i class="dot-hol"></i>${t('Tatil')}</span><span><i class="lg-exam"></i>${t('Sınav haftası')}</span></div>`;
  const sel=calDay||t0,it=dayItems(sel);
  g+=`<div class="cal-sel"><div class="label">${fmtDate(sel)}${yr(sel)}</div>`;
  const rows=[];if(it.hol)rows.push(`<div class="small"><span class="chip ok">${t('Tatil')}</span> ${esc(it.hol)}</div>`);
  it.ac.forEach(a=>rows.push(`<div class="small"><span class="chip mute">${t('Akademik')}</span> ${esc(a.n)}</div>`));
  it.ev.forEach(e=>rows.push(eventRow(e)));
  slotsOn(sel).filter(x=>!x.hol).forEach(({c,s})=>rows.push(`<div class="small muted">${esc(s.start)} · ${esc(c.name)}</div>`));
  g+=(rows.length?rows.join(''):`<div class="small muted">${t('Bu gün için kayıt yok.')}</div>`)+`</div>`;
  return g;
}
function studyWeeks(n){
  const ws=weekStart(today()),out=[];
  for(let i=n-1;i>=0;i--){const a=addDays(ws,-7*i),b=addDays(a,6);out.push({ws:a,m:S.study.filter(x=>x.date>=a&&x.date<=b).reduce((s,x)=>s+x.mins,0)})}
  return out;
}
function renderEvents(){
  const t0=today();
  /* çalışma sayacı */
  const ws=weekStart(t0),week=S.study.filter(x=>x.date>=ws),byC={};week.forEach(x=>byC[x.courseId]=(byC[x.courseId]||0)+x.mins);
  const total=Object.values(byC).reduce((a,b)=>a+b,0),max=Math.max(1,...Object.values(byC));
  const termTot=S.study.filter(x=>x.date>=S.term.start).reduce((a,x)=>a+x.mins,0);
  let h=weekCard(false);
  h+=`<div class="sheet"><h2>${t('Çalışma sayacı')}</h2>`;
  if(S.timer){const c=courseById(S.timer.courseId);h+=`<div class="row between"><div><div class="label">${c?esc(c.name):''}</div><div class="clock tmr" data-start="${S.timer.startedAt}">00:00</div></div><button class="primary" data-act="stopTimer">${t('Durdur')}</button></div>`}
  else if(S.courses.length)h+=`<div class="row"><select id="tmCourse" style="flex:1;min-width:12em" aria-label="${t('Ders seç')}">${S.courses.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><button class="primary" data-act="startTimer">${t('Başlat')}</button></div>`;
  else h+=`<p class="muted small">${t('Önce ders ekle')}</p>`;
  h+=`<div class="label">${t('Bu hafta {h}',{h:total?'· '+dur(total):''})}</div>`;
  h+=total?`<div class="bars">${Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([id,m])=>{const c=courseById(id);return `<div class="bar" style="--c:${col(c?c.color:0)}"><span>${esc(c?c.name:'?')}</span><span class="tr"><i style="width:${Math.round(m/max*100)}%"></i></span><span class="num small">${dur(m)}</span></div>`}).join('')}</div>`:`<p class="muted small">${t('Bu hafta henüz çalışma kaydın yok.')}</p>`;
  const sw=studyWeeks(8),smax=Math.max(60,...sw.map(x=>x.m));
  if(S.study.length)h+=`<div class="label">${t('Son 8 hafta')}</div><div class="cols" role="img" aria-label="${t('Son 8 haftalık çalışma süresi')}">${sw.map((x,i)=>{const d=parse(x.ws);return `<div class="colw ${i===sw.length-1?'now':''}"><span class="cv num">${x.m?fmt1(x.m/60):''}</span><span class="cb"><i style="height:${Math.round(x.m/smax*100)}%"></i></span><span class="cl">${d.getDate()} ${NM().months[d.getMonth()].slice(0,3)}</span></div>`}).join('')}</div><div class="muted small">${t('Saat cinsinden; her sütun bir hafta.')}</div>`;
  h+=`<details data-key="study-manual" ${op('study-manual')}><summary>${t('Elle ekle')}</summary><div class="row" style="padding-top:6px"><select id="smCourse" style="flex:1;min-width:10em" aria-label="${t('Ders seç')}">${S.courses.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><input id="smMins" type="number" inputmode="numeric" min="1" max="600" placeholder="${t('Dakika')}" style="width:7em"><button class="sm" data-act="addStudy">${t('Ekle')}</button></div></details>`;
  if(termTot)h+=`<div class="muted small">${t('Dönem toplamı')}: ${dur(termTot)}</div>`;
  h+=`</div>`;
  /* sınavlar ve takvim */
  h+=`<div class="row between"><h2>${t('Sınavlar ve ödevler')}</h2><button class="primary sm" data-act="newEvent">${t('+ Ekle')}</button></div>`;
  h+=`<div class="seg" role="group" aria-label="${t('Görünüm')}"><button data-act="evView" data-v="list" aria-pressed="${evView==='list'}">${t('Liste')}</button><button data-act="evView" data-v="month" aria-pressed="${evView==='month'}">${t('Ay')}</button></div>`;
  if(evView==='month')h+=`<div class="sheet">${monthHtml()}</div>`;
  else{
    const f=e=>evFilter==='all'||(evFilter==='sinav'?(e.type==='sinav'||e.type==='quiz'):(e.type==='odev'||e.type==='proje'));
    const up=S.events.filter(e=>e.date>=t0&&f(e)).sort((a,b)=>a.done-b.done||(a.date+a.time).localeCompare(b.date+b.time));
    const past=S.events.filter(e=>e.date<t0&&f(e)).sort((a,b)=>b.date.localeCompare(a.date));
    h+=`<div class="seg" role="group" aria-label="${t('Filtre')}">${[['all','Tümü'],['sinav','Sınav ve quiz'],['odev','Ödev ve proje']].map(([k,v])=>`<button data-act="evFilter" data-f="${k}" aria-pressed="${evFilter===k}">${t(v)}</button>`).join('')}</div>`;
    h+=up.length?`<div class="sheet">${up.map(eventRow).join('')}</div>`:`<div class="sheet empty"><h3>${t('Yaklaşan bir şey yok')}</h3><p>${t('Vize, final, quiz ve ödev teslim tarihlerini ekle. Kaç gün kaldığını burada ve Bugün sayfasında görürsün.')}</p></div>`;
    if(past.length)h+=`<details data-key="past-ev" ${op('past-ev')}><summary>${t('Geçmiş ({n})',{n:past.length})}</summary><div class="sheet">${past.map(eventRow).join('')}</div></details>`;
  }
  /* akademik takvim */
  const ai=acadItems().filter(a=>a.to>=t0);
  if(ai.length)h+=`<details class="sheet" data-key="acad-list" ${op('acad-list')}><summary>${t('Akademik takvim')}${ACAD_TPL[S.settings.acad]?' · '+esc(ACAD_TPL[S.settings.acad].name):''}</summary>${ai.map(a=>`<div class="rec"><span>${esc(a.n)}<br><span class="muted small">${rangeText(a)}</span></span><span class="chip ${a.kind==='exam'?'warn':'mute'}">${a.from<=t0?t('şu an'):daysWord(diffDays(t0,a.from))}</span><span></span></div>`).join('')}</details>`;
  $('#v-takvim').innerHTML=h;tickTimer();
}
function renderTimerBar(){
  const el=$('#timerBar');if(!S.timer||current==='takvim'||(current==='bugun'&&S.settings.examMode)){el.hidden=true;el.innerHTML='';return}
  const c=courseById(S.timer.courseId);el.hidden=false;
  el.innerHTML=`<div class="timerbar"><span>${t('Çalışıyorsun: {c}',{c:esc(c?c.name:'')})} · <span class="num tmr" data-start="${S.timer.startedAt}">00:00</span></span><button class="sm" data-act="stopTimer">${t('Durdur')}</button></div>`;
}
function tickTimer(){document.querySelectorAll('.tmr').forEach(el=>{const s=Math.max(0,Math.floor((Date.now()-Number(el.dataset.start))/1000));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;el.textContent=(h?h+':':'')+pad(m)+':'+pad(x)})}
setInterval(()=>{if(S.timer)tickTimer()},1000);


