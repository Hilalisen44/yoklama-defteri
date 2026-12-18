const openSet=new Set();
const op=k=>openSet.has(k)?'open':'';
function attendanceOf(c){const ls=S.log.filter(l=>l.courseId===c.id&&l.status!=='cancelled');const p=ls.filter(l=>l.status==='present').length;return ls.length?Math.round(p/ls.length*100):null}
function hbars(rows,suffix){const max=Math.max(1,...rows.map(r=>r.v));return `<div class="bars">${rows.map(r=>`<div class="bar" style="--c:${r.c}"><span>${esc(r.n)}</span><span class="tr"><i style="width:${Math.max(2,Math.round(r.v/(r.max||max)*100))}%"></i></span><span class="num small">${r.label!=null?r.label:r.v+(suffix||'')}</span></div>`).join('')}</div>`}
function renderCourses(){
  const pres=S.log.filter(l=>l.status==='present').length,abs=S.log.filter(l=>counts(l.status)).length;
  const g=gpaOf(currentResults()),ag=cumulativeGpa(),P=pending();
  let h=`<h2>${t('Devamsızlık ve notlar')}</h2>`;
  if(!S.courses.length){$('#v-dersler').innerHTML=h+`<div class="sheet empty">${art()}<h3>${t('Ders yok_t')}</h3><p>${t('İlk dersini ekle: gününü, saatini ve hocanın verdiği devamsızlık hakkını gir.')}</p><div><button class="primary" data-act="newCourse">${t('Ders ekle')}</button></div></div>`;return}
  const done=S.courses.filter(c=>status(c).k==='bad').length;
  h+=`<div class="stats4"><div class="stat"><b>${pres+abs?Math.round(pres/(pres+abs)*100):100}%</b><span>${t('Derse katılım')}</span></div><div class="stat"><b style="color:var(--${done?'bad':'ok'})">${done}</b><span>${t('Hakkı biten ders')}</span></div><div class="stat"><b>${g!=null?fmt(g):'–'}</b><span>${t('Dönem ortalaması')}</span></div><div class="stat"><b>${ag!=null?fmt(ag):'–'}</b><span>${t('Genel ortalama')}</span></div></div>`;
  const list=S.courses.map(c=>({c,st:status(c)})).sort((a,b)=>rankK[a.st.k]-rankK[b.st.k]||a.st.left-b.st.left);
  h+=`<div class="clist">`+list.map(({c,st})=>{const k=st.part,a=pAllow(c,k),u=pUsed(c,k),pc=P.filter(x=>x.c.id===c.id).length,r=result(c);
    return `<button class="ccard ${st.k}" style="--c:${col(c.color)}" data-act="detail" data-c="${c.id}" aria-label="${esc(c.name)}: ${u} / ${a} ${pUnit(c,k)}, ${st.t}">
      <span class="cc-top"><strong>${esc(c.name)}</strong><span class="chip ${st.k}">${shortLeft(c,st.left)}</span></span>
      <span class="cc-mid"><span class="cc-num"><b>${u}</b>/${a} <small>${pUnit(c,k)}${hasLab(c)?' · '+partName(k).toLowerCase():''}</small></span>${miniTicks(c,k)}</span>
      <span class="cc-meta muted small">${c.slots.map(s=>NM().short[s.day]+' '+s.start).join(', ')}${r?` · ${r.letter}`:''}${pc?` · ${t('{n} gün işaretlenmedi',{n:pc})}`:''}</span></button>`}).join('')+`</div>`;
  /* hedef ortalama */
  const tg=num(S.settings.gpaTarget);
  let plan='';
  if(tg!=null){const one=(cum)=>{const p=gpaPlan(tg,cum),lab=cum?t('Genel ortalama'):t('Dönem ortalaması');
      if(p.none)return `<div class="small">${lab}: ${t('Kredisi girilmiş ve notu eksik ders yok.')}</div>`;
      if(p.impossible)return `<div class="small bad-t">${lab}: ${t('Bu dönem hepsinden {l} alsan da {g} olmuyor.',{l:S.settings.scale[0][0],g:fmt(tg)})}</div>`;
      return `<div class="small">${lab}: ${t('Kalan {n} dersten ortalama en az {l} ({k}) almalısın.',{n:p.count,l:p.letter,k:fmt(p.coef)})}${p.best?' '+t('En çok etkiyi {c} ({k} kredi) yapar.',{c:esc(p.best.name),k:p.best.credit}):''}</div>`};
    plan=one(false)+(S.archive.length?one(true):'')}
  h+=`<div class="sheet"><div class="row between"><h3>${t('Hedef ortalama')}</h3><input id="gpaTarget" type="number" inputmode="decimal" step="0.05" min="0" max="4" value="${tg!=null?tg:''}" placeholder="3,00" aria-label="${t('Hedef ortalama')}" style="width:7em"></div>${plan||`<p class="muted small">${t('Hedeflediğin ortalamayı yaz, kalan derslerden ne alman gerektiğini hesaplayayım. Derslere kredi girmeyi unutma.')}</p>`}</div>`;
  /* akademik özet */
  const all=allResults(),passed=all.filter(r=>r.status==='pass'||r.status==='cond'),cond=all.filter(r=>r.status==='cond'),failed=all.filter(r=>r.status==='fail');
  const done$=passed.reduce((a,r)=>a+(Number(r.credit)||0),0),load=S.courses.reduce((a,c)=>a+(Number(c.credit)||0),0);
  h+=`<details class="sheet" data-key="acsum" ${op('acsum')}><summary>${t('Akademik özet')}</summary>
    <div class="stats"><div class="stat"><b>${fmt1(done$)}</b><span>${t('Tamamlanan kredi/AKTS')}</span></div><div class="stat"><b>${fmt1(load)}</b><span>${t('Bu dönemin yükü ({n} ders)',{n:S.courses.length})}</span></div><div class="stat"><b>${passed.length}</b><span>${t('Geçilen ders')}</span></div></div>
    ${cond.length?`<div class="label">${t('Şartlı geçtiğin dersler')}</div>${cond.map(r=>`<div class="rec"><span>${esc(r.name)}<br><span class="muted small">${esc(r.term)}</span></span><span class="chip warn">${esc(r.letter||'')}</span><span></span></div>`).join('')}`:''}
    ${failed.length?`<div class="label">${t('Kaldığın dersler')}</div>${failed.map(r=>`<div class="rec"><span>${esc(r.name)}<br><span class="muted small">${esc(r.term)}</span></span><span class="chip bad">${esc(r.letter||'')}</span><span></span></div>`).join('')}`:''}
    ${!cond.length&&!failed.length?`<p class="muted small">${t('Şartlı geçtiğin ya da kaldığın ders yok.')}</p>`:''}
  </details>`;
  /* grafikler */
  const att=S.courses.map(c=>({c,v:attendanceOf(c)})).filter(x=>x.v!=null);
  const gr=S.courses.map(c=>({c,v:result(c)?result(c).avg:partialAvg(c)})).filter(x=>x.v!=null);
  if(att.length||gr.length)h+=`<details class="sheet" data-key="charts" ${op('charts')}><summary>${t('Grafikler')}</summary>
    ${att.length?`<div class="label">${t('Derslere katılım')}</div>${hbars(att.map(x=>({n:x.c.name,v:x.v,max:100,c:col(x.c.color),label:x.v+'%'})))}`:''}
    ${gr.length?`<div class="label">${t('Not ortalamaları (girilen notlarla)')}</div>${hbars(gr.map(x=>({n:x.c.name,v:Math.round(x.v),max:100,c:col(x.c.color),label:fmt1(x.v)})))}`:''}
  </details>`;
  h+=`<div class="row"><button data-act="report">${t('Dönem raporu (PDF)')}</button>${canSaveFile()?`<button class="ghost" data-act="csv">${t('Excel için CSV')}</button>`:''}</div>`;
  h+=`<p class="muted small">${t('Devamsızlık hakkını her ders için hocanın söylediği sayı olarak girersin. {x} Bunu Ayarlar\'dan değiştirebilirsin.',{x:S.settings.countExcused?t('Raporlu günler devamsızlığa sayılıyor.'):t('Raporlu günler devamsızlığa sayılmıyor.')})}</p>`;
  $('#v-dersler').innerHTML=h;
}
let detailId=null;
const COMP_TPL=[['Vize + Final',[['Vize',40],['Final',60,1]]],['Vize + Ödev + Final',[['Vize',30],['Ödev',20],['Final',50,1]]],['Vize + Proje + Final',[['Vize',30],['Proje',20],['Final',50,1]]],['Vize + Quiz + Final',[['Vize',30],['Quiz',10],['Final',60,1]]],['Laboratuvar + Vize + Final',[['Laboratuvar',20],['Vize',30],['Final',50,1]]]];
function detailHtml(c){
  const st=status(c),gi=gradeInfo(c),tw=totalW(c),fc=finComp(c),lt=letterTargets(c);
  const partBlock=k=>{const s=pStatus(c,k),un=pUnit(c,k);let ticks='';for(let i=0;i<Math.max(s.a,s.u);i++)ticks+=`<span class="tick ${i<s.u?(i<s.a?'used':'over'):''}"></span>`;
    const sl=pSlots(c,k)[0];const sk=sl?skipText(c,sl):null;
    return `<div class="part ${s.k}"><div class="absrow"><div><div class="label">${hasLab(c)?t('{p} devamsızlığı',{p:partName(k)}):t('Devamsızlık')}</div><div><span class="big">${s.u}</span> <span class="muted">/ ${s.a} ${un}</span></div></div><span class="chip ${s.k}">${s.t} · ${leftText(c,s.left,k)}</span></div>
      <div class="ticks" role="img" aria-label="${s.u} / ${s.a} ${un}">${ticks}</div>${sk?`<div class="skip ${sk.k}">${t('Bir sonraki derse:')} ${sk.t}</div>`:''}</div>`};
  const recs=S.log.filter(l=>l.courseId===c.id).sort((x,y)=>y.date.localeCompare(x.date)||(y.slotStart||'').localeCompare(x.slotStart||''));
  const notes=(c.notes||[]).slice().sort((x,y)=>y.date.localeCompare(x.date));
  return `<div class="detail ${st.k}" data-detail="${c.id}" style="--c:${col(c.color)}">
    <div class="row between"><h2>${esc(c.name)}</h2><button type="button" class="ghost sm" data-close aria-label="${t('Kapat')}">✕</button></div>
    <div class="muted small">${c.slots.map(s=>NM().days[s.day]+' '+s.start+' · '+t('{n} saat',{n:s.hours})+(hasLab(c)?' ('+partName(s.kind).toLowerCase()+')':'')).join(', ')}${c.room?' · '+esc(c.room):''}${c.teacher?' · '+esc(c.teacher):''}</div>
    ${parts(c).map(partBlock).join('')}
    <div class="row"><button type="button" class="sm" data-act="addDay" data-c="${c.id}">${t('+ Gün ekle')}</button><button type="button" class="sm ghost" data-act="editCourse" data-c="${c.id}">${t('Dersi düzenle')}</button></div>
    <div class="sep"></div>
    <div class="row between"><div class="label">${t('Notlar')} · ${gi.s}</div><span class="chip ${Math.abs(tw-100)<0.01?'ok':'warn'}">${t('Toplam %{w}',{w:fmt1(tw)})}</span></div>
    <div class="comps">${(c.comps||[]).map(x=>`<div class="comp"><input class="cn" value="${esc(x.n)}" maxlength="30" data-comp="n" data-c="${c.id}" data-x="${x.id}" aria-label="${t('Not adı')}"><label class="cw"><span>%</span><input type="number" inputmode="numeric" min="0" max="100" value="${x.w}" data-comp="w" data-c="${c.id}" data-x="${x.id}" aria-label="${t('Etkisi (%)')}"></label><input type="number" inputmode="decimal" min="0" max="100" value="${x.v??''}" placeholder="${t('Not')}" data-comp="v" data-c="${c.id}" data-x="${x.id}" aria-label="${esc(x.n)} ${t('notu')}"><button type="button" class="ghost sm" data-act="delComp" data-c="${c.id}" data-x="${x.id}" aria-label="${t('Sil')}">✕</button></div>`).join('')}</div>
    <div class="row"><button type="button" class="sm" data-act="addComp" data-c="${c.id}">${t('+ Not ekle')}</button>
      <select data-comptpl="${c.id}" aria-label="${t('Hazır şablon')}" style="width:auto;flex:1;min-width:10em"><option value="">${t('Hazır şablon seç…')}</option>${COMP_TPL.map((x,i)=>`<option value="${i}">${t(x[0])}</option>`).join('')}</select></div>
    <div class="grid2">${fc?`<label class="f">${t('Bütünleme')}<input type="number" inputmode="decimal" min="0" max="100" value="${c.but??''}" placeholder="–" data-but="${c.id}"></label>`:''}<label class="f">${t('Kredi / AKTS')}<input type="number" inputmode="decimal" min="0" max="30" step="0.5" data-credit="${c.id}" value="${c.credit||''}" placeholder="–"></label></div>
    <details data-key="fs-${c.id}" ${op('fs-'+c.id)}><summary>${t('Hangisi final sayılsın?')}</summary><label class="f"><span class="muted small" style="font-weight:400">${t('Bütünleme bu notun yerine geçer ve bu nottan en az {m} alman gerekir.',{m:S.settings.finalMin})}</span><select data-finsel="${c.id}"><option value="">${t('Hiçbiri (finalsiz ders)')}</option>${(c.comps||[]).map(x=>`<option value="${x.id}" ${x.fin?'selected':''}>${esc(x.n)}</option>`).join('')}</select></label></details>
    <div class="gres ${gi.k}">${gi.t}</div>
    ${lt&&lt.length&&(c.comps||[]).some(x=>compVal(c,x)!=null)?`<div class="label">${t('Hedef harf notu için kalanlardan gereken')}</div><div class="targets">${lt.map(x=>`<span class="tg ${x.n>100?'no':x.n>=85?'hard':''}"><b>${esc(x.l)}</b>${x.n>100?'–':x.n}</span>`).join('')}</div>`:''}
    <details data-key="n-${c.id}" ${op('n-'+c.id)}><summary>${t('Notlarım ({n})',{n:notes.length})}</summary>
      <div class="list" style="padding-top:6px">
        <textarea id="nt-${c.id}" maxlength="1000" placeholder="${t('Not yaz…')}" aria-label="${t('Not yaz…')}"></textarea>
        <div class="row"><button type="button" class="sm primary" data-act="addNote" data-c="${c.id}">${t('Not ekle')}</button><label class="btn sm">${t('Fotoğraf ekle')}<input type="file" accept="image/*" data-photo-for="${c.id}"></label></div>
        <div>${notes.length?notes.map(nt=>`<div class="note">${nt.photo?`<button type="button" class="thumb" data-act="viewPhoto" data-c="${c.id}" data-n="${nt.id}" aria-label="${t('Fotoğraf')}"><img data-photo="${nt.photo}" alt=""></button>`:'<span></span>'}<div><div class="muted small">${relDate(nt.date)}</div>${nt.text?`<p>${esc(nt.text)}</p>`:''}</div><button type="button" class="ghost sm" data-act="delNote" data-c="${c.id}" data-n="${nt.id}" aria-label="${t('Notu sil')}">${t('Sil')}</button></div>`).join(''):`<div class="muted small">${t('Henüz not yok.')}</div>`}</div>
      </div></details>
    <details data-key="r-${c.id}" ${op('r-'+c.id)}><summary>${t('Yoklama kayıtları ({n})',{n:recs.length})}</summary>
      ${recs.length?recs.map(l=>{const k=logKind(c,l);return `<div class="rec"><span>${relDate(l.date)}${l.slotStart?' · <span class="num">'+esc(l.slotStart)+'</span>':''}${hasLab(c)?' · '+partName(k).toLowerCase():''}</span><span class="chip ${stChip(l.status)}">${t(STATUS[l.status])}${counts(l.status)?' +'+pCost(c,k,l.hours)+' '+pUnit(c,k):''}</span><button type="button" class="ghost sm" data-act="undo" data-id="${l.id}" aria-label="${t('Kaydı sil')}">${t('Sil')}</button></div>`}).join(''):`<div class="muted small">${t('Henüz kayıt yok.')}</div>`}
    </details>
    <div class="row end"><button type="button" class="primary" data-close>${t('Kapat')}</button></div></div>`;
}
function openDetail(c){detailId=c.id;openDlg(detailHtml(c),null,()=>{detailId=null});loadThumbs(dform)}
let rdT=0;
/* Detay penceresini yeniden çizerken, kullanıcının o an geçtiği alanın odağını koru */
function refreshDetail(){
  if(!detailId||!dlg.open||!dform.querySelector('[data-detail]'))return;
  clearTimeout(rdT);rdT=setTimeout(()=>{
    if(!detailId||!dlg.open||!dform.querySelector('[data-detail]'))return;const c=courseById(detailId);if(!c){closeDlg();return}
    const ae=document.activeElement,sel=ae&&dform.contains(ae)?(ae.dataset.comp?`[data-x="${ae.dataset.x}"][data-comp="${ae.dataset.comp}"]`:ae.dataset.but?'[data-but]':ae.dataset.credit?'[data-credit]':ae.id?'#'+ae.id:null):null;
    const y=dlg.scrollTop;dform.innerHTML=detailHtml(c);loadThumbs(dform);dlg.scrollTop=y;
    if(sel){const n=dform.querySelector(sel);if(n){n.focus();if(n.select&&n.type!=='file')try{n.select()}catch(e){}}}
  },0);
}

