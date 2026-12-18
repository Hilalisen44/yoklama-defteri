function slotRowHtml(s={day:1,start:'09:00',hours:2,kind:'t'}){return `<div class="slotrow"><label class="f">${t('Gün')}<select class="sDay">${WEEK.map(i=>`<option value="${i}" ${Number(s.day)===i?'selected':''}>${NM().days[i]}</option>`).join('')}</select></label>
  <label class="f">${t('Başlangıç')}<input class="sStart" type="time" value="${esc(s.start)}" required></label><label class="f">${t('Ders saati')}<input class="sHours" type="number" inputmode="numeric" min="1" max="10" value="${s.hours}" required></label>
  <label class="f sKindW">${t('Tür')}<select class="sKind"><option value="t" ${s.kind!=='u'?'selected':''}>${t('Teori')}</option><option value="u" ${s.kind==='u'?'selected':''}>${t('Uygulama')}</option></select></label>
  <button type="button" class="ghost rm">${t('Kaldır')}</button></div>`}
const ABS_UNITS=[['ders','Ders (gün)'],['saat','Ders saati'],['hafta','Hafta'],['yuzde','Yüzde (%)']];
function absBlock(p,src){return `<div class="absblk"><div class="grid2"><label class="f">${t('Kaç tane gelmeyebilirsin?')}<input id="${p}AbsMax" type="number" inputmode="decimal" min="0" max="99" step="any" value="${src.v}" required></label>
  <label class="f">${t('Birim')}<select id="${p}AbsUnit">${ABS_UNITS.map(([k,v])=>`<option value="${k}" ${src.u===k?'selected':''}>${t(v)}</option>`).join('')}</select></label></div><p class="muted small conv" id="${p}Conv" aria-live="polite"></p></div>`}
const absSrcOf=o=>o&&o.absSrc?{v:o.absSrc.v,u:o.absSrc.u}:{v:o?o.absMax:4,u:o?o.absUnit:'ders'};
function readAbs(p,sl){
  const v=Math.max(0,Number($('#'+p+'AbsMax').value)||0),u=$('#'+p+'AbsUnit').value;
  if(u==='ders'||u==='saat')return{absMax:Math.min(99,Math.round(v)),absUnit:u,absSrc:null};
  const r=convertAbs(v,u,sl.length,sl.reduce((a,s)=>a+s.hours,0),S.term.weeks);
  return{absMax:Math.min(99,r.absMax),absUnit:'ders',absSrc:{v,u}};
}
function convHint(v,u,sl){
  if(!sl.length)return t('Bu kısım için en az bir ders günü seç.');
  const ses=sl.length,hrs=sl.reduce((a,s)=>a+s.hours,0),e=convertAbs(v,u,ses,hrs,S.term.weeks).eq;
  if(u==='hafta'||u==='yuzde')return t('{n} ders olarak kaydedilir: yaklaşık {h} ders saati, {w} hafta.',{n:e.ders,h:e.saat,w:e.hafta});
  const w=u==='saat'?e.saat/hrs:e.ders/ses;
  return t('Haftada {s} ders ({h} saat) var. Bu yaklaşık {w} haftalık devamsızlık, dönemin %{p} kadarı.',{s:ses,h:hrs,w:fmt1(w),p:e.yuzde});
}
function openCourse(c){
  const ci=c?c.color:S.courses.length%8,lab=!!(c&&c.lab);
  openDlg(`<div class="cform" id="cForm"><h2>${c?t('Dersi düzenle'):t('Ders ekle_t')}</h2>
  <label class="f">${t('Ders adı')}<input id="cName" required maxlength="60" placeholder="${t('Örn. Web Tasarım Temelleri')}" autocomplete="off" value="${c?esc(c.name):''}"></label>
  <div class="label">${t('Ders günleri')}</div><div id="slotRows" class="list ${lab?'labmode':''}">${(c&&c.slots.length?c.slots:[undefined]).map(s=>slotRowHtml(s)).join('')}</div>
  <button type="button" id="addSlot">${t('+ Başka gün ekle')}</button>
  <div class="label">${t('Devamsızlık hakkı')}<span id="tPartLbl" ${lab?'':'hidden'}> · ${t('Teori')}</span></div>
  ${absBlock('c',absSrcOf(c))}
  <p class="muted small">${t('Hocanın söylediği gibi yaz: “4 ders”, “2 hafta” ya da “%30”. Uygulama gerisini hesaplar.')}</p>
  <label class="chk"><input type="checkbox" id="cLab" ${lab?'checked':''}> ${t('Uygulama (lab) devamsızlığı ayrı sayılıyor')}</label>
  <div id="labBox" ${lab?'':'hidden'}><div class="label">${t('Devamsızlık hakkı')} · ${t('Uygulama')}</div>${absBlock('l',absSrcOf(c&&c.lab?c.lab:{absMax:2,absUnit:'ders'}))}<p class="muted small">${t('Yukarıdaki ders günlerinde uygulama olanların türünü “Uygulama” seç.')}</p></div>
  <details><summary>${t('Diğer bilgiler (hoca, derslik, kredi, renk)')}</summary><div class="list" style="padding-top:8px">
    <div class="grid2"><label class="f">${t('Öğretim elemanı')}<input id="cTeacher" maxlength="50" placeholder="${t('İsteğe bağlı')}" value="${c?esc(c.teacher):''}" autocomplete="off"></label>
    <label class="f">${t('Derslik')}<input id="cRoom" maxlength="30" placeholder="${t('Örn. Lab 2')}" value="${c?esc(c.room):''}" autocomplete="off"></label></div>
    <label class="f">${t('Kredi / AKTS')}<input id="cCredit" type="number" inputmode="decimal" min="0" max="30" step="0.5" value="${c&&c.credit?c.credit:''}"></label>
    <div class="label">${t('Renk')}</div><div class="swatches">${[0,1,2,3,4,5,6,7].map(i=>`<label><input type="radio" name="cColor" value="${i}" ${i===ci?'checked':''} aria-label="${t('Renk {n}',{n:i+1})}"><span style="--c:${col(i)}"></span></label>`).join('')}</div>
    ${c?'':`<p class="muted small">${t('Not ağırlıklarını (vize, final, ödev, proje…) dersi ekledikten sonra Derslerim’de dersin üstüne dokunarak düzenlersin.')}</p>`}</div></details>
  <div class="row between">${c?`<button type="button" id="delCourse" class="danger">${t('Dersi sil')}</button>`:'<span></span>'}<div class="row"><button type="button" class="ghost" data-close>${t('Vazgeç')}</button><button class="primary" type="submit">${t('Kaydet')}</button></div></div></div>`,
  ()=>{
    const name=$('#cName').value.trim();if(!name){$('#cName').focus();return}
    const labOn=$('#cLab').checked;
    const slots=readSlots(labOn);
    if(labOn&&!slots.some(s=>s.kind==='u')){toast(t('Uygulama için en az bir ders gününün türünü “Uygulama” seç.'));return}
    if(labOn&&!slots.some(s=>s.kind==='t')){toast(t('Teori için de en az bir gün olmalı. Ders sadece uygulamaysa kutuyu kapat.'));return}
    const tsl=slots.filter(s=>s.kind==='t'),usl=slots.filter(s=>s.kind==='u'),A=readAbs('c',tsl);
    const data={name,teacher:$('#cTeacher').value.trim(),room:$('#cRoom').value.trim(),color:Number((dform.querySelector('input[name="cColor"]:checked')||{}).value)||0,
      absMax:A.absMax,absUnit:A.absUnit,absSrc:A.absSrc,lab:labOn?readAbs('l',usl):null,credit:Math.max(0,Number($('#cCredit').value)||0),slots};
    if(c)Object.assign(c,data);else{endSample();S.courses.push({id:uid(),comps:defComps(S.settings.vizeW),but:null,notes:[],...data})}
    closeDlg();commit(c?t('Ders güncellendi'):t('Ders eklendi'));
  });
  const upd=()=>{const labOn=$('#cLab').checked,sl=readSlots(labOn);
    $('#slotRows').classList.toggle('labmode',labOn);$('#labBox').hidden=!labOn;$('#tPartLbl').hidden=!labOn;
    $('#cConv').textContent=convHint($('#cAbsMax').value,$('#cAbsUnit').value,sl.filter(s=>s.kind==='t'));
    if(labOn)$('#lConv').textContent=convHint($('#lAbsMax').value,$('#lAbsUnit').value,sl.filter(s=>s.kind==='u'))};
  $('#addSlot').onclick=()=>{$('#slotRows').insertAdjacentHTML('beforeend',slotRowHtml());upd()};
  $('#slotRows').addEventListener('click',e=>{if(e.target.closest('.rm')){if($('#slotRows').children.length>1){e.target.closest('.slotrow').remove();upd()}else toast(t('En az bir gün olmalı'))}});
  $('#cForm').addEventListener('input',upd);$('#cForm').addEventListener('change',upd);upd();
  const del=$('#delCourse');if(del)del.onclick=()=>{if(!del.dataset.c){del.dataset.c='1';del.textContent=t('Emin misin? Tekrar bas');return}
    const id=c.id;(c.notes||[]).forEach(n=>{if(n.photo)PDB.del(n.photo).catch(()=>{})});S.courses=S.courses.filter(x=>x.id!==id);S.log=S.log.filter(l=>l.courseId!==id);S.events=S.events.filter(x=>x.courseId!==id);S.study=S.study.filter(x=>x.courseId!==id);if(S.timer&&S.timer.courseId===id)S.timer=null;closeDlg();commit(t('Ders silindi'))};
}
function readSlots(labOn){return [...dform.querySelectorAll('.slotrow')].map(r=>({day:Number(r.querySelector('.sDay').value),start:r.querySelector('.sStart').value||'09:00',hours:Math.min(10,Math.max(1,Number(r.querySelector('.sHours').value)||1)),kind:labOn&&r.querySelector('.sKind').value==='u'?'u':'t'}))}
function openEvent(){
  openDlg(`<h2>${t('Sınav veya ödev ekle')}</h2>
  <div class="grid2"><label class="f">${t('Tür')}<select id="eType">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}">${t(v)}</option>`).join('')}</select></label>
  <label class="f">${t('Ders')}<select id="eCourse"><option value="">${t('Ders seçme')}</option>${S.courses.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label></div>
  <div class="grid2"><label class="f">${t('Tarih')}<input id="eDate" type="date" value="${calDay&&calDay>=today()?calDay:addDays(today(),7)}" required></label><label class="f">${t('Saat')}<input id="eTime" type="time"></label></div>
  <label class="f">${t('Açıklama')}<input id="eTitle" maxlength="80" placeholder="${t('Örn. Vize, 2. ödev teslimi')}" autocomplete="off"></label><p class="muted small" id="eWarn" aria-live="polite"></p>${btns(t('Ekle'))}`,
  ()=>{if(!$('#eDate').value)return;S.events.push({id:uid(),type:$('#eType').value,courseId:$('#eCourse').value,title:$('#eTitle').value.trim(),date:$('#eDate').value,time:$('#eTime').value,done:false});closeDlg();commit(t('Eklendi'))});
  const chk=()=>{const d=$('#eDate').value,tm=$('#eTime').value,same=S.events.filter(e=>!e.done&&e.date===d&&(e.type==='sinav'||e.type==='quiz'));
    const isEx=['sinav','quiz'].includes($('#eType').value),clash=tm&&same.find(e=>e.time===tm);
    $('#eWarn').textContent=!d||!isEx||!same.length?'':clash?t('Dikkat: o saatte başka bir sınavın var ({c}).',{c:(courseById(clash.courseId)||{}).name||clash.title}):t('O gün {n} sınavın daha var.',{n:same.length})};
  ['eDate','eTime','eType'].forEach(id=>$('#'+id).addEventListener('change',chk));chk();
}
function lastClassDate(c){for(let i=0;i<60;i++){const d=addDays(today(),-i);if(c.slots.some(s=>s.day===parse(d).getDay()))return d}return today()}
function openDay(c){
  let stv='absent';
  const fill=()=>{const d=$('#dDate').value||today(),wd=parse(d).getDay(),same=c.slots.filter(s=>s.day===wd),list=same.length?same:c.slots;
    $('#dSlot').innerHTML=list.map((s,i)=>`<option value="${i}" data-start="${esc(s.start)}" data-h="${s.hours}" data-k="${s.kind||'t'}">${same.length?'':t('{d} dersi',{d:NM().days[s.day]})+' · '}${esc(s.start)} · ${t('{n} saat',{n:s.hours})}${hasLab(c)?' · '+partName(s.kind):''}</option>`).join('')||`<option data-start="" data-h="1" data-k="t">1</option>`;
    const notes=[];if(!same.length)notes.push(t('Bu ders {d} günü yok. Telafi dersiyse olduğu gibi kaydedebilirsin.',{d:NM().days[wd]}));
    const hol=holidayFor(d,list[0]&&list[0].start);if(hol)notes.push(t('Bu gün tatil görünüyor ({n}).',{n:hol}));if(d>today())notes.push(t('İleri bir tarih seçtin.'));$('#dayNote').textContent=notes.join(' ')};
  openDlg(`<h2>${t('Gün ekle')}</h2><p class="muted small">${esc(c.name)}</p>
    <label class="f">${t('Tarih')}<input id="dDate" type="date" value="${lastClassDate(c)}" max="${today()}" required></label>
    <label class="f">${t('Ders')}<select id="dSlot"></select></label>
    <div class="label">${t('Durum')}</div><div class="seg" role="group" aria-label="${t('Durum')}" id="dStatus">${Object.keys(STATUS).map(k=>`<button type="button" data-st="${k}" aria-pressed="${k===stv}">${t(STATUS[k])}</button>`).join('')}</div>
    <p class="muted small" id="dayNote"></p>${btns(t('Kaydet'))}`,
  ()=>{const d=$('#dDate').value;if(!d)return;const o=$('#dSlot').selectedOptions[0],start=o?o.dataset.start:'',hours=Number(o?o.dataset.h:1)||1,kind=o&&o.dataset.k==='u'?'u':'t';
    const k=recKey(c.id,d,start),had=S.log.some(l=>recKey(l.courseId,l.date,l.slotStart)===k);S.log=S.log.filter(l=>recKey(l.courseId,l.date,l.slotStart)!==k);
    S.log.push({id:uid(),courseId:c.id,date:d,slotStart:start,hours,status:stv,kind});openSet.add('r-'+c.id);closeDlg();commit(had?t('Kayıt güncellendi'):t('Gün eklendi'))});
  $('#dStatus').addEventListener('click',e=>{const b=e.target.closest('button[data-st]');if(!b)return;stv=b.dataset.st;$('#dStatus').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#dDate').addEventListener('change',fill);fill();
}
function openShare(){
  const code=programCode(),ne=S.events.filter(e=>!e.done&&e.date>=today()).length;
  openDlg(`<h2>${t('Programı paylaş')}</h2><p class="muted small">${t('Arkadaşın Program > Kod yükle > QR okut ile bu kodu okutsun. QR okutamıyorsa aşağıdaki metni gönder.')}${ne?' '+t('Kodda {n} yaklaşan sınav ve ödev tarihi de var.',{n:Math.min(25,ne)}):''}</p>
    <div class="qrbox">${qrSvg(code)}</div><textarea class="code" readonly id="codeText">${esc(code)}</textarea>
    <div class="row end"><button type="button" class="ghost" data-close>${t('Kapat')}</button>${canShare()?`<button type="button" id="shareBtn">${t('Paylaş')}</button>`:''}<button type="button" class="primary" id="copyBtn">${t('Kopyala')}</button></div>`);
  $('#copyBtn').onclick=()=>copyText(code).then(ok=>{toast(ok?t('Kopyalandı'):t('Kopyalanamadı, metni elle seç'));if(!ok)$('#codeText').select()});
  const sb=$('#shareBtn');if(sb)sb.onclick=()=>shareText(code,'Yoklama Defteri');
}
function tryCode(text){
  let r;try{r=readCode(text)}catch(e){toast(t('Bu bir program kodu değil. YD ile başlayan kodun tamamını yapıştır.'));return}
  if(!r.courses.length){toast(t('Kodda ders bulunamadı'));return}
  stopScan();importPreview(r);
}
/* Kod okunduktan sonra: hangi dersler eklensin, sınav tarihleri gelsin mi */
function importPreview(r){
  const have=new Set(S.isSample?[]:S.courses.map(c=>c.name.toLocaleLowerCase('tr')));
  openDlg(`<h2>${t('Hangi dersleri ekleyelim?')}</h2><p class="muted small">${t('Alttan ya da üstten aldığın dersler sınıfınkinden farklıysa işaretlerini kaldır.')}</p>
    <div class="picklist">${r.courses.map((c,i)=>{const dup=have.has(c.name.toLocaleLowerCase('tr'));return `<label class="chk pick"><input type="checkbox" data-pick="${i}" ${dup?'':'checked'}><span><strong>${esc(c.name)}</strong><span class="muted small">${c.slots.map(s=>NM().short[s.day]+' '+s.start).join(', ')}${c.lab?' · '+t('uygulama ayrı'):''}${dup?' · '+t('zaten var'):''}</span></span></label>`}).join('')}</div>
    <div class="row"><button type="button" class="ghost sm" id="pickAll">${t('Hepsini seç')}</button><button type="button" class="ghost sm" id="pickNone">${t('Hiçbirini seçme')}</button></div>
    ${r.events.length?`<label class="chk"><input type="checkbox" id="impEv" checked> ${t('Seçtiğin derslerin sınav ve ödev tarihlerini de ekle ({n})',{n:r.events.length})}</label>`:''}
    ${r.holidays.length?`<p class="muted small">${t('{n} okul tatili de eklenecek.',{n:r.holidays.length})}</p>`:''}
    ${S.isSample||!S.courses.length?'':`<label class="chk"><input type="checkbox" id="codeReplace"> ${t('Mevcut derslerimi sil, yerine bunları koy')}</label>`}${btns(t('Dersleri ekle'))}`,
  ()=>{const pick=[...dform.querySelectorAll('[data-pick]')].filter(x=>x.checked).map(x=>Number(x.dataset.pick));
    applyCode(r,pick,!!($('#impEv')&&$('#impEv').checked),!!($('#codeReplace')&&$('#codeReplace').checked))});
  $('#pickAll').onclick=()=>dform.querySelectorAll('[data-pick]').forEach(x=>x.checked=true);
  $('#pickNone').onclick=()=>dform.querySelectorAll('[data-pick]').forEach(x=>x.checked=false);
}
function openImport(){
  const live=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&!IN_FRAME;
  openDlg(`<h2>${t('Program kodu yükle')}</h2><p class="muted small">${t('Kameranı arkadaşının ekranındaki QR koda tut ya da YD ile başlayan metni yapıştır.')}</p>
    <div class="scan" id="scanBox" hidden><video id="scanVideo" muted playsinline></video></div>
    <div class="row">${live?`<button type="button" id="camBtn">${t('Kamerayı aç')}</button>`:''}<label class="btn">${t('QR fotoğrafından oku')}<input type="file" accept="image/*" id="qrFile"></label></div>
    <textarea class="code" id="codeText" spellcheck="false" autocomplete="off" placeholder="YD2-…"></textarea>${btns(t('Devam'))}`,
  ()=>tryCode($('#codeText').value));
  const cb=$('#camBtn');if(cb)cb.onclick=async()=>{$('#scanBox').hidden=false;cb.disabled=true;
    const ok=await startScan($('#scanVideo'),code=>{toast(t('QR okundu'));tryCode(code)});
    if(!ok){$('#scanBox').hidden=true;cb.disabled=false}};
  $('#qrFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image();img.onload=()=>{const code=decodeImage(img);URL.revokeObjectURL(img.src);if(code&&/YD[12]-/.test(code)){toast(t('QR okundu'));tryCode(code)}else toast(t('Fotoğrafta QR kod bulunamadı. Kodun net ve tamamen görünür olduğu bir fotoğraf seç.'))};img.src=URL.createObjectURL(f)};
}
function markBackup(){S.lastBackup=Date.now();S.backupSnooze=0;save();renderToday();renderSettings()}
window.YoklamaSaved=name=>{if(/yedek|backup/i.test(String(name)))markBackup()};
function openBackupText(out){
  if(out){const txt=JSON.stringify({...S,timer:null});openDlg(`<h2>${t('Yedeğini al')}</h2><p class="muted small">${t('Bu metin tüm verilerini içerir. Kendine gönder ya da bir yere kaydet. Fotoğraflar metne dahil değildir, onlar için dosya olarak kaydet.')}</p><textarea class="code" readonly id="codeText">${esc(txt)}</textarea><div class="row end"><button type="button" class="ghost" data-close>${t('Kapat')}</button>${canShare()?`<button type="button" id="shareBtn">${t('Paylaş')}</button>`:''}<button type="button" class="primary" id="copyBtn">${t('Kopyala')}</button></div>`);
    $('#copyBtn').onclick=()=>copyText(txt).then(ok=>{toast(ok?t('Kopyalandı'):t('Kopyalanamadı, metni elle seç'));if(ok)markBackup()});const sb=$('#shareBtn');if(sb)sb.onclick=()=>{shareText(txt,'Yoklama Defteri');markBackup()};return}
  openDlg(`<h2>${t('Yedeği yükle')}</h2><p class="muted small">${t('Daha önce aldığın yedek metnini buraya yapıştır. Bu cihazdaki veriler yedektekilerle değişir.')}</p><textarea class="code" id="codeText" spellcheck="false"></textarea>${btns(t('Yedeği yükle'))}`,
    ()=>{if(restore($('#codeText').value))closeDlg();else toast(t('Bu metin geçerli bir yedek değil'))});
}
function restore(text){
  try{const d=JSON.parse(text);const photos=d.__photos;delete d.__photos;const n=d.v>=2?normalize(d):normalize(migrate(d));if(!Array.isArray(n.courses))return false;n.isSample=false;n.lastBackup=Date.now();S=n;
    if(photos&&typeof photos==='object')Object.entries(photos).forEach(([k,v])=>PDB.put(k,v).catch(()=>{}));commit(t('Yedek yüklendi'));return true}catch(e){return false}
}
async function backupFile(){
  const data={...S,timer:null,__photos:{}};
  const ids=[];S.courses.forEach(c=>(c.notes||[]).forEach(n=>{if(n.photo)ids.push(n.photo)}));
  for(const id of ids){try{const v=await PDB.get(id);if(v)data.__photos[id]=v}catch(e){}}
  if(saveFile(`yoklama-defteri-yedek-${today()}.json`,JSON.stringify(data))&&!IS_APP)markBackup();
}
/* Hazır akademik takvimden bugüne uyan dönem */
function acadTerm(key){const tp=ACAD_TPL[key];if(!tp)return null;const t0=today();
  const ts=tp.terms.map(([start,weeks,name])=>({start,weeks,name,end:addDays(start,weeks*7-1)}));
  return ts.find(x=>t0>=x.start&&t0<=addDays(x.end,21))||ts.find(x=>x.start>t0)||ts[ts.length-1]}
function openWelcome(){
  if(dlg.open)return;
  const at=acadTerm('bingol-2026');
  openDlg(`<h2>${t('Hoş geldin')}</h2><p class="muted small">${t('Birkaç bilgiyle başlayalım. Bunları sonra Ayarlar\'dan değiştirebilirsin.')}</p>
    <div class="grid2"><label class="f">${t('Adın')}<input id="wName" maxlength="30" placeholder="${t('İsteğe bağlı')}" autocomplete="given-name"></label><label class="f">${t('Üniversite / bölüm')}<input id="wSchool" maxlength="60" placeholder="${t('İsteğe bağlı')}" autocomplete="organization"></label></div>
    <label class="chk"><input type="checkbox" id="wAcad" ${S.settings.acad?'checked':''}> ${t('Bingöl Üniversitesi 2026–2027 akademik takvimini kullan')}</label>
    <div class="grid2"><label class="f">${t('Dönem başlangıcı')}<input id="wStart" type="date" value="${S.settings.acad&&at?at.start:defaultTermStart()}" required></label><label class="f">${t('Dönem kaç hafta?')}<input id="wWeeks" type="number" inputmode="numeric" min="1" max="30" value="${S.settings.acad&&at?at.weeks:15}" required></label></div>
    <div class="label">${t('Dil')}</div><div class="seg" id="wLang">${[['tr','Türkçe'],['en','English']].map(([k,v])=>`<button type="button" data-l="${k}" aria-pressed="${LANG()===k}">${v}</button>`).join('')}</div>
    <div class="label">${t('Derslerini nasıl ekleyelim?')}</div>
    <label class="chk"><input type="radio" name="wMode" value="empty" checked> ${t('Kendim gireceğim')}</label>
    <label class="chk"><input type="radio" name="wMode" value="code"> ${t('Sınıf arkadaşımdan program kodu alacağım')}</label>
    <div class="row end"><button type="button" class="ghost" data-close>${t('Önce örneğe bakayım')}</button><button class="primary" type="submit">${t('Başla')}</button></div>`,
  ()=>{const mode=(dform.querySelector('input[name="wMode"]:checked')||{}).value;const st=S.settings;const n=blank();n.settings=st;st.acad=$('#wAcad').checked?'bingol-2026':'';st.examMode=false;
    n.profile.name=$('#wName').value.trim();n.profile.school=$('#wSchool').value.trim();n.term.start=$('#wStart').value||defaultTermStart();n.term.weeks=Math.min(30,Math.max(1,Number($('#wWeeks').value)||15));
    const a=st.acad&&acadTerm(st.acad);n.term.name=a&&a.start===n.term.start?a.name:termName(n.term.start);
    S=n;closeDlg();commit(t('Hazırsın'));if(mode==='code')openImport();else{show('program');openCourse()}});
  $('#wAcad').onchange=e=>{if(e.target.checked&&at){$('#wStart').value=at.start;$('#wWeeks').value=at.weeks}};
  $('#wLang').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const keep={n:$('#wName').value,s:$('#wSchool').value,d:$('#wStart').value,w:$('#wWeeks').value,a:$('#wAcad').checked};S.settings.lang=b.dataset.l;save();renderAll();dlg.close();openWelcome();$('#wName').value=keep.n;$('#wSchool').value=keep.s;$('#wStart').value=keep.d;$('#wWeeks').value=keep.w;$('#wAcad').checked=keep.a};
}
function openNewTerm(){
  const tp=ACAD_TPL[S.settings.acad],nx=tp&&tp.terms.find(x=>x[0]>S.term.start);
  const next=nx?nx[0]:addDays(termEnd(),42),weeks=nx?nx[1]:S.term.weeks;
  openDlg(`<h2>${t('Yeni döneme geç')}</h2><p class="muted small">${t('Bu dönemin dersleri, devamsızlıkları ve notları “Geçmiş dönemler” bölümüne taşınır ve silinmez.')}</p>
    <label class="f">${t('Biten dönemin adı')}<input id="ntOld" maxlength="40" value="${esc(S.term.name)}"></label>
    <div class="grid2"><label class="f">${t('Yeni dönemin başlangıcı')}<input id="ntStart" type="date" value="${next}" required></label><label class="f">${t('Dönem kaç hafta?')}<input id="ntWeeks" type="number" min="1" max="30" value="${weeks}"></label></div>
    <label class="chk"><input type="checkbox" id="ntKeep"> ${t('Dersleri yeni döneme taşı (yoklama ve notlar sıfırlanır)')}</label>${btns(t('Dönemi arşivle'))}`,
  ()=>{const start=$('#ntStart').value;if(!start)return;
    const results=S.courses.map(c=>{const r=result(c);return{name:c.name,credit:Number(c.credit)||0,avg:r?r.avg:null,letter:r?r.letter:null,coef:r?r.coef:null,status:r?r.status:null,abs:used(c),absMax:allowance(c),unit:pUnitKey(c,status(c).part)}});
    S.archive.unshift({id:uid(),name:$('#ntOld').value.trim()||S.term.name,start:S.term.start,weeks:S.term.weeks,results});
    const keep=$('#ntKeep').checked;
    S.term={name:nx&&nx[0]===start?nx[2]:termName(start),start,weeks:Math.min(30,Math.max(1,Number($('#ntWeeks').value)||15))};
    if(!keep)S.courses.forEach(c=>(c.notes||[]).forEach(n=>{if(n.photo)PDB.del(n.photo).catch(()=>{})}));
    S.courses=keep?S.courses.map(c=>({...c,id:uid(),comps:(c.comps||[]).map(x=>({...x,id:uid(),v:null})),but:null})):[];S.log=[];S.events=[];S.study=[];S.timer=null;S.isSample=false;S.settings.examMode=false;
    closeDlg();commit(t('Yeni dönem başladı'));show(keep?'program':'dersler')});
}
function viewPhoto(c,n){
  openDlg(`<img class="photo-full" id="pv" alt="">${n.text?`<p>${esc(n.text)}</p>`:''}<div class="row between"><button type="button" class="danger" id="pvDel">${t('Fotoğrafı sil')}</button><button type="button" class="primary" data-close>${t('Kapat')}</button></div>`);
  PDB.get(n.photo).then(v=>{if(v)$('#pv').src=v}).catch(()=>{});
  $('#pvDel').onclick=()=>{PDB.del(n.photo).catch(()=>{});delete n.photo;if(!n.text)c.notes=c.notes.filter(x=>x!==n);closeDlg();commit(t('Silindi'))};
}

function openIntro(step){
  const steps=[
    [art(),t('Her kutucuk bir devamsızlık hakkı'),t('Hocanın verdiği hakkı girersin. Gelmediğin her ders bir kutucuğu doldurur. Kutular dolmaya yaklaşınca ders sarıya, sonra kırmızıya döner.')],
    [art('buttons'),t('Geldim mi, gelmedim mi?'),t('Ders bitince tek dokunuşla işaretle. Unuttuğun günler “Bekleyen yoklama” olarak Bugün sayfasında seni bekler.')],
    [art('qr'),t('Programı sınıftan al'),t('Bir arkadaşın programını QR kod olarak paylaşır, sen okutursun. Herkes aynı dersleri tek seferde kurar.')]];
  if(step>=steps.length){closeDlg();setTimeout(openWelcome,50);return}
  const [pic,title,body]=steps[step];
  openDlg(`<div class="intro">${pic}<h2>${title}</h2><p class="muted">${body}</p><div class="dots" aria-hidden="true">${steps.map((x,i)=>`<i class="${i===step?'on':''}"></i>`).join('')}</div>
    <div class="row between" style="width:100%"><button type="button" class="ghost" data-act="introNext" data-s="${steps.length}">${t('Geç')}</button><button type="button" class="primary" data-act="introNext" data-s="${step+1}">${step===steps.length-1?t('Başlayalım'):t('İleri')}</button></div></div>`);
}
function openNews(){
  const items={{YENILIKLER}};  /* kaynak/surum.json dosyasındaki "yenilikler" listesi */
  openDlg(`<h2>${t('{v} sürümünde neler var',{v:APPVER})}</h2><ul class="news">${items.map(x=>`<li>${t(x)}</li>`).join('')}</ul><div class="row end"><button type="button" class="primary" data-close>${t('Tamam')}</button></div>`,null,()=>{if(S.seen!==APPVER){S.seen=APPVER;save()}});
}

