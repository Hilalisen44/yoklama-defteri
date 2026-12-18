/* ================= çatı ================= */
const TABS=[['bugun','Bugün','<path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2"/>'],['program','Program','<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 13h3M8 17h3M14 13h3"/>'],['dersler','Dersler','<path d="M4 19V5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h6M8 11h6"/>'],['takvim','Sınav/Çalışma','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'],['ayarlar','Ayarlar','<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>']];
const TITLES={bugun:'Bugün',program:'Program',dersler:'Derslerim',takvim:'Sınav ve çalışma',ayarlar:'Ayarlar'};
let current='bugun';
function renderShell(){
  $('#tabs').setAttribute('aria-label',t('Bölümler'));$('#fab').setAttribute('aria-label',t('Ders ekle'));
  $('#tabsInner').innerHTML=TABS.map(([k,l,ic])=>`<button data-tab="${k}" aria-current="${current===k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${ic}</svg>${t(l)}${k==='bugun'?'<span class="badge" id="pendBadge" hidden></span>':''}</button>`).join('');
  $('#title').textContent=t(TITLES[current]);
  const sn=$('#sampleNotice');sn.hidden=!S.isSample;sn.innerHTML=S.isSample?`<span>${t('Şu an örnek bir öğrencinin programını görüyorsun.')}</span><button class="primary sm" data-act="welcome">${t('Kendi programımı kur')}</button>`:'';
}
function mobileWeb(){const ua=navigator.userAgent||'',standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  return /^https?:$/.test(location.protocol)&&!IN_FRAME&&!IS_APP&&!standalone&&(/Android|iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))}
function renderInstall(){
  const el=$('#installNotice');let off=false;try{off=localStorage.getItem('yd-install-off')==='1'}catch(e){}
  const ua=navigator.userAgent||'',standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  const web=/^https?:$/.test(location.protocol)&&!IN_FRAME&&!IS_APP&&!standalone&&!off;
  const android=/Android/i.test(ua),ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  if(!web||!(android||ios)){el.hidden=true;el.innerHTML='';return}
  const inApp=/Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|TikTok|musical_ly|Twitter/i.test(ua);
  const otherIOS=ios&&/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser|GSA\//.test(ua);
  const link=location.href.split('#')[0];
  const shareIcon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-label="Paylaş simgesi" style="vertical-align:-3px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';
  const close=`<button class="ghost sm" data-act="installOff">${t('Kapat')}</button>`;
  let h;
  if(inApp||otherIOS){
    const where=ios?'Safari':'Chrome';
    h=`<div class="inst"><strong>${t('Bu linki {b} ile aç',{b:where})}</strong><p>${ios?t('iPhone’da uygulama yalnızca Safari’den kurulur.'):t('Bu uygulamanın içinden dosya inmeyebilir.')} ${t('Sağ üstteki ⋯ menüsünden “{b}’de aç” seç ya da linki kopyalayıp {b}’ye yapıştır.',{b:where})}</p>
      <div class="row"><button class="btn primary sm" data-act="copyLink" data-l="${esc(link)}">${t('Linki kopyala')}</button>${close}</div></div>`;
  }else if(android){
    h=`<div class="inst"><strong>${t('Android uygulamasını kur')}</strong><p>${t('Bildirimler ve ana ekran widget’ı uygulamada var.')}</p>
      <div class="row"><a class="btn primary sm" href="YoklamaDefteri.apk" download data-act="apkTap">${t('Uygulamayı indir')}</a>${close}</div>
      <details data-key="inst-help" ${op('inst-help')||(apkTapped?'open':'')}><summary>${t('Nasıl kurulur?')}</summary><ol>
        <li>${t('“Uygulamayı indir”e bas. “Dosya zararlı olabilir” derse “Yine de indir”.')}</li>
        <li>${t('İnen YoklamaDefteri.apk dosyasına dokun (bildirimlerden ya da İndirilenler klasöründen).')}</li>
        <li>${t('“Bilinmeyen uygulama” uyarısı çıkarsa Ayarlar’a gir ve “Bu kaynaktan izin ver”i aç, geri dön.')}</li>
        <li>${t('“Yükle”ye bas. Play Protect sorarsa “Yine de yükle” de.')}</li>
        <li>${t('Uygulamayı aç. Verilerini taşımak istersen bu sayfada Ayarlar → Verilerim → Yedek’ten yedek alıp uygulamada yükleyebilirsin.')}</li></ol></details></div>`;
  }else{
    h=`<div class="inst"><strong>${t('iPhone’a kur')}</strong><ol>
        <li>${t('Ekranın altındaki Paylaş düğmesine bas')} ${shareIcon}</li>
        <li>${t('Menüyü aşağı kaydır, “Ana Ekrana Ekle”ye dokun.')}</li>
        <li>${t('Sağ üstteki “Ekle”ye bas. Ana ekranında “Yoklama” simgesi çıkar.')}</li></ol>
      <p>${t('Uygulamayı artık o simgeden aç; verilerin orada saklanır.')}</p><div class="row">${close}</div></div>`;
  }
  el.hidden=false;el.innerHTML=h;
}
let apkTapped=false;
function renderAll(){applyLook();renderShell();renderInstall();renderToday();renderProgram();renderCourses();renderEvents();renderSettings();renderTimerBar();refreshDetail();$('#fab').hidden=current!=='dersler'||!S.courses.length;RENDERS.forEach(f=>{try{f()}catch(err){console.error(err)}})}
function commit(msg,undoSnap){save();renderAll();nativeSync();if(msg)toast(msg,undoSnap)}
function show(tab){
  if(!TITLES[tab])tab='bugun';current=tab;
  document.querySelectorAll('section[data-view]').forEach(s=>s.hidden=s.dataset.view!==tab);
  document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===tab?'true':'false'));
  $('#title').textContent=t(TITLES[tab]);renderTimerBar();$('#fab').hidden=tab!=='dersler'||!S.courses.length;window.scrollTo(0,0);
  try{sessionStorage.setItem('yd-tab',tab)}catch(e){}
}
function endSample(){if(S.isSample){const st=S.settings;S=blank();S.settings=st}}

