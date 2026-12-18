/* ================= dönem raporu ve CSV ================= */
const RP_CSS=`.rp{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#18202f;font-size:11pt;line-height:1.4;background:#fff}
.rp h1{font-size:18pt;margin:0 0 2pt;color:#18202f}.rp h2{font-size:12.5pt;margin:14pt 0 6pt;color:#2445c4}
.rp .meta{color:#5a6578;font-size:10pt;margin:0}
.rp .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:6pt;margin:10pt 0}
.rp .kpi{border:1px solid #dbe0e9;border-radius:6pt;padding:6pt 8pt}.rp .kpi b{display:block;font-size:15pt}.rp .kpi span{font-size:8.5pt;color:#5a6578}
.rp table{width:100%;border-collapse:collapse;font-size:9.5pt}.rp th{text-align:left;background:#eef1f6;font-weight:700;padding:5pt 6pt;border-bottom:1px solid #dbe0e9}
.rp td{padding:5pt 6pt;border-bottom:1px solid #e6e9f0;vertical-align:top}.rp tr{page-break-inside:avoid;break-inside:avoid}
.rp small{color:#5a6578}.rp .ok{color:#1d7a4b;font-weight:700}.rp .warn{color:#9a5a00;font-weight:700}.rp .bad{color:#c22f28;font-weight:700}
.rp .foot{margin-top:16pt;color:#5a6578;font-size:8.5pt;border-top:1px solid #dbe0e9;padding-top:6pt}
@media screen and (max-width:600px){.rp .kpis{grid-template-columns:repeat(2,1fr)}.rp table.main thead{display:none}.rp table.main tr{display:block;border-bottom:1px solid #dbe0e9;padding:6pt 0}.rp table.main td{display:block;border:0;padding:2pt 0}
.rp table.main td[data-l]::before{content:attr(data-l) ": ";color:#5a6578;font-size:8.5pt}.rp h1{font-size:15pt}}`;
function reportBody(){
  const t0=today(),gp=gpaOf(currentResults()),cg=cumulativeGpa(),wk=termWeek();
  const pres=S.log.filter(l=>l.status==='present').length,abs=S.log.filter(l=>counts(l.status)).length;
  const sLab={pass:t('Geçti'),cond:t('Şartlı geçti'),fail:t('Kaldı')};
  const rows=S.courses.map(c=>{const r=result(c),st=status(c),gi=gradeInfo(c);
    const absT=parts(c).map(k=>{const p=pStatus(c,k);return `${hasLab(c)?partName(k)+': ':''}${p.u} / ${p.a} ${pUnit(c,k)}`}).join('<br>');
    const comps=(c.comps||[]).map(x=>{const v=compVal(c,x);return `${esc(x.n)} (%${fmt1(x.w)}): <b>${v!=null?fmt1(v):'–'}</b>${x.fin&&num(c.but)!=null?' <small>'+t('büt')+'</small>':''}`}).join('<br>');
    return `<tr><td><b>${esc(c.name)}</b>${c.teacher?`<br><small>${esc(c.teacher)}</small>`:''}</td><td data-l="${t('Kredi')}">${c.credit||'–'}</td><td data-l="${t('Devamsızlık')}">${absT}<br><span class="${st.k}">${st.t}</span></td><td data-l="${t('Notlar')}">${comps||'–'}</td><td data-l="${t('Sonuç')}">${r?`<b>${fmt1(r.avg)}</b> ${r.letter}<br><span class="${r.status==='pass'?'ok':r.status==='cond'?'warn':'bad'}">${sLab[r.status]}</span>`:`<small>${esc(gi.s||'')}</small>`}</td></tr>`}).join('');
  const ev=S.events.filter(e=>!e.done&&e.date>=t0).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,12);
  const studyTerm=S.study.filter(x=>x.date>=S.term.start),byC={};studyTerm.forEach(x=>byC[x.courseId]=(byC[x.courseId]||0)+x.mins);
  const tot=studyTerm.reduce((a,x)=>a+x.mins,0);
  let h=`<h1>${t('Dönem raporu')} · ${esc(S.term.name)}</h1><p class="meta">${[S.profile.name,S.profile.school].filter(Boolean).map(esc).join(' · ')}${S.profile.name||S.profile.school?' · ':''}${t('Hazırlanma tarihi: {d}',{d:fmtDate(t0)+yr(t0)})}${wk>=1&&wk<=S.term.weeks?' · '+t('Dönemin {w}. haftası',{w:wk}):''}</p>
    <div class="kpis"><div class="kpi"><b>${pres+abs?Math.round(pres/(pres+abs)*100):100}%</b><span>${t('Derse katılım')}</span></div><div class="kpi"><b>${S.courses.filter(c=>status(c).k==='bad').length}</b><span>${t('Hakkı biten ders')}</span></div><div class="kpi"><b>${gp!=null?fmt(gp):'–'}</b><span>${t('Dönem ortalaması')}</span></div><div class="kpi"><b>${cg!=null?fmt(cg):'–'}</b><span>${t('Genel ortalama')}</span></div></div>
    <h2>${t('Dersler')}</h2><table class="main"><thead><tr><th>${t('Ders')}</th><th>${t('Kredi')}</th><th>${t('Devamsızlık')}</th><th>${t('Notlar')}</th><th>${t('Sonuç')}</th></tr></thead><tbody>${rows||`<tr><td colspan="5">${t('Ders yok')}</td></tr>`}</tbody></table>`;
  if(ev.length)h+=`<h2>${t('Yaklaşan sınav ve ödevler')}</h2><table><tbody>${ev.map(e=>{const c=courseById(e.courseId);return `<tr><td>${fmtDate(e.date)}${e.time?' · '+esc(e.time):''}</td><td>${t(TYPES[e.type]||'Sınav')}${e.title?': '+esc(e.title):''}</td><td>${c?esc(c.name):''}</td></tr>`}).join('')}</tbody></table>`;
  if(tot)h+=`<h2>${t('Çalışma süresi')}</h2><table><tbody>${Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([id,m])=>`<tr><td>${esc((courseById(id)||{}).name||'?')}</td><td>${dur(m)}</td></tr>`).join('')}<tr><td><b>${t('Dönem toplamı')}</b></td><td><b>${dur(tot)}</b></td></tr></tbody></table>`;
  if(S.archive.length)h+=`<h2>${t('Geçmiş dönemler')}</h2><table><tbody>${S.archive.map(a=>{const g=gpaOf(a.results||[]);return `<tr><td>${esc(a.name)}</td><td>${t('{n} ders',{n:(a.results||[]).length})}</td><td>${g!=null?t('Dönem ortalaması {g}',{g:fmt(g)}):t('Ortalama yok')}</td></tr>`}).join('')}</tbody></table>`;
  h+=`<p class="foot">Yoklama Defteri ${APPVER} · ${t('Bu rapor öğrencinin kendi girdiği bilgilerden hazırlanmıştır; resmi belge değildir.')}</p>`;
  return h;
}
function reportHtml(){return `<!DOCTYPE html><html lang="${LANG()}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t('Dönem raporu')+' '+S.term.name)}</title><style>@page{size:A4;margin:14mm}body{margin:0}${RP_CSS}</style></head><body><div class="rp">${reportBody()}</div></body></html>`}
function printReport(){
  const title=t('Dönem raporu')+' '+S.term.name;
  if(IS_APP&&window.YoklamaApp.printHtml){try{window.YoklamaApp.printHtml(reportHtml(),title);closeDlg();return}catch(e){}}
  let pa=$('#printArea');if(!pa){pa=document.createElement('div');pa.id='printArea';document.body.appendChild(pa)}
  pa.innerHTML=`<style>${RP_CSS}</style><div class="rp">${reportBody()}</div>`;
  closeDlg();document.body.classList.add('printing');const old=document.title;document.title=title;
  const done=()=>{document.body.classList.remove('printing');document.title=old;pa.innerHTML='';window.removeEventListener('afterprint',done)};
  window.addEventListener('afterprint',done);
  setTimeout(()=>{try{window.print()}catch(e){done();toast(t('Yazdırma açılamadı'))}},60);
}
function openReport(){
  if(!S.courses.length){toast(t('Önce ders ekle'));return}
  openDlg(`<div class="row between"><h2>${t('Dönem raporu')}</h2><button type="button" class="ghost sm" data-close aria-label="${t('Kapat')}">✕</button></div>
    <p class="muted small">${IS_APP?t('“PDF olarak kaydet”e basınca yazdırma ekranı açılır. Yazıcı yerine “PDF olarak kaydet”i seç.'):t('“PDF olarak kaydet”e basınca yazdırma ekranı açılır. Hedef olarak “PDF olarak kaydet”i seç.')}${IN_FRAME?' '+t('Bu önizlemede yazdırma çalışmayabilir; uygulamada ya da sitede dene.'):''}</p>
    <div class="rpbox"><style>${RP_CSS}</style><div class="rp">${reportBody()}</div></div>
    <div class="row end">${canSaveFile()?`<button type="button" class="ghost" data-act="csv">${t('Excel için CSV')}</button>`:''}<button type="button" class="primary" data-act="printReport">${t('PDF olarak kaydet')}</button></div>`);
}
function csvText(){
  const q=v=>{v=v==null?'':String(v);return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},line=a=>a.map(q).join(';');
  const sLab={pass:t('Geçti'),cond:t('Şartlı geçti'),fail:t('Kaldı')},L=[];
  L.push(line([t('Ders'),t('Kredi'),t('Teori devamsızlık'),t('Teori hakkı'),t('Uygulama devamsızlık'),t('Uygulama hakkı'),t('Birim'),t('Durum'),t('Notlar'),t('Ortalama'),t('Harf'),t('Sonuç')]));
  S.courses.forEach(c=>{const r=result(c),lab=hasLab(c);
    L.push(line([c.name,c.credit||'',pUsed(c,'t'),pAllow(c,'t'),lab?pUsed(c,'u'):'',lab?pAllow(c,'u'):'',pUnit(c,'t')+(lab?' / '+pUnit(c,'u'):''),status(c).t,
      (c.comps||[]).map(x=>{const v=compVal(c,x);return `${x.n} %${fmt1(x.w)}: ${v!=null?fmt1(v):'-'}`}).join(' | '),r?fmt1(r.avg):'',r?r.letter:'',r?sLab[r.status]:'']))});
  L.push('');L.push(line([t('Yoklama kayıtları')]));L.push(line([t('Tarih'),t('Ders'),t('Saat'),t('Kısım'),t('Durum')]));
  S.log.slice().sort((a,b)=>a.date.localeCompare(b.date)||(a.slotStart||'').localeCompare(b.slotStart||'')).forEach(l=>{const c=courseById(l.courseId);if(!c)return;
    L.push(line([l.date,c.name,l.slotStart||'',hasLab(c)?partName(logKind(c,l)):t('Teori'),t(STATUS[l.status])]))});
  if(S.events.length){L.push('');L.push(line([t('Sınav ve ödevler')]));L.push(line([t('Tarih'),t('Saat'),t('Tür'),t('Ders'),t('Açıklama'),t('Durum')]));
    S.events.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).forEach(e=>L.push(line([e.date,e.time||'',t(TYPES[e.type]||'Sınav'),(courseById(e.courseId)||{}).name||'',e.title||'',e.done?t('Bitti'):''])))}
  return '\ufeff'+L.join('\r\n');
}
function exportCsv(){if(!S.courses.length){toast(t('Önce ders ekle'));return}saveFile(`yoklama-defteri-${today()}.csv`,csvText(),'text/csv')}

