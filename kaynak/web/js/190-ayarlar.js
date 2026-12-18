let installEvt=null,resetAsk=false,delArchive=null;
function renderSettings(){
  const st=S.settings;
  const holRow=h=>`<div class="rec"><span>${esc(h.n)}<br><span class="muted small">${rangeText(h)}</span></span><span class="chip ${h.official?'mute':'info'}">${h.official?t('Resmi'):t('Okul')}</span>${h.official?'<span></span>':`<button class="ghost sm" data-act="delHoliday" data-id="${h.id}">${t('Sil')}</button>`}</div>`;
  const hols=upcomingHolidays();
  const seg=(act,cur,opts,label)=>`<div class="seg" role="group" aria-label="${label}">${opts.map(([k,v])=>`<button data-act="${act}" data-v="${k}" aria-pressed="${cur===k}">${v}</button>`).join('')}</div>`;
  const group=(key,title,sub,body)=>`<details class="group" data-key="${key}" ${op(key)}><summary><span class="gt">${title}</span><span class="gs">${sub}</span></summary><div class="gbody">${body}</div></details>`;
  /* 1. Dönem ve kurallar */
  let g1=`<div class="sheet"><h3>${t('Profil ve dönem')}</h3>
    <div class="grid2"><label class="f">${t('Adın')}<input id="sName" maxlength="30" value="${esc(S.profile.name)}" placeholder="${t('İsteğe bağlı')}" autocomplete="given-name"></label>
    <label class="f">${t('Üniversite / bölüm')}<input id="sSchool" maxlength="60" value="${esc(S.profile.school)}" placeholder="${t('İsteğe bağlı')}" autocomplete="organization"></label></div>
    <label class="f">${t('Dönem adı')}<input id="sTermName" maxlength="40" value="${esc(S.term.name)}"></label>
    <div class="grid2"><label class="f">${t('Dönem başlangıcı')}<input id="sStart" type="date" value="${esc(S.term.start)}"></label>
    <label class="f">${t('Dönem kaç hafta?')}<input id="sWeeks" type="number" inputmode="numeric" min="1" max="30" value="${S.term.weeks}"></label></div>
    <div class="muted small">${t('Dönem {d} günü bitiyor.',{d:fmtDate(termEnd())+yr(termEnd())})}</div>
    <div><button data-act="newTerm">${t('Dönemi bitir, yenisine geç')}</button></div></div>`;
  const tp=ACAD_TPL[st.acad];
  g1+=`<details class="sheet" data-key="s-acad" ${op('s-acad')}><summary>${t('Akademik takvim')}</summary>
    <label class="f">${t('Hazır takvim')}<select id="sAcad"><option value="">${t('Kullanma')}</option>${Object.entries(ACAD_TPL).map(([k,v])=>`<option value="${k}" ${st.acad===k?'selected':''}>${esc(v.name)}</option>`).join('')}</select></label>
    ${tp?`<p class="muted small">${t('Sınav haftaları Bugün sayfasında ve aylık takvimde görünür. Tarihler okulun ilan ettiği takvimden girildi; değişirse kendi tarihini ekle.')}</p><div><button data-act="acadTerm">${t('Dönem tarihlerini takvimden ayarla')}</button></div>`:''}
    ${S.acad.length?`<div>${S.acad.map(a=>`<div class="rec"><span>${esc(a.n)}<br><span class="muted small">${rangeText({from:a.from,to:a.to||a.from})}</span></span><span class="chip ${a.kind==='exam'?'warn':'mute'}">${a.kind==='exam'?t('Sınav'):t('Bilgi')}</span><button class="ghost sm" data-act="delAcad" data-id="${a.id}">${t('Sil')}</button></div>`).join('')}</div>`:''}
    <div class="sep"></div><div class="label">${t('Kendi tarihini ekle')}</div>
    <label class="f">${t('Açıklama')}<input id="aName" maxlength="50" placeholder="${t('Örn. Mazeret sınavları')}" autocomplete="off"></label>
    <div class="grid2"><label class="f">${t('Başlangıç')}<input id="aFrom" type="date"></label><label class="f">${t('Bitiş')}<input id="aTo" type="date"></label></div>
    <label class="chk"><input type="checkbox" id="aExam" checked> ${t('Sınav haftası')}</label>
    <div><button data-act="addAcad">${t('Tarihi ekle')}</button></div></details>`;
  if(S.archive.length)g1+=`<details class="sheet" data-key="s-arch" ${op('s-arch')}><summary>${t('Geçmiş dönemler')} (${S.archive.length})</summary>${S.archive.map(a=>{const g=gpaOf(a.results||[]);return `<details data-key="a-${a.id}" ${op('a-'+a.id)}><summary>${esc(a.name)} · ${g!=null?t('Dönem ortalaması {g}',{g:fmt(g)}):t('Ortalama yok')}</summary>
      ${(a.results||[]).map(r=>`<div class="rec"><span>${esc(r.name)}<br><span class="muted small">${r.avg!=null?fmt1(r.avg):'–'} · ${r.credit||0} ${t('Kredi').toLowerCase()} · ${t('Devamsızlık').toLowerCase()} ${r.abs}/${r.absMax}</span></span><span class="chip ${r.status==='pass'?'ok':r.status==='cond'?'warn':r.status==='fail'?'bad':'mute'}">${r.letter||'–'}</span><span></span></div>`).join('')}
      ${delArchive===a.id?`<div class="row"><button class="danger sm" data-act="delArchiveYes" data-id="${a.id}">${t('Evet, hepsini sil')}</button><button class="ghost sm" data-act="delArchiveNo">${t('Vazgeç')}</button></div>`:`<button class="ghost sm" data-act="delArchive" data-id="${a.id}">${t('Bu dönemi sil')}</button>`}</details>`}).join('')}</details>`;
  g1+=`<details class="sheet" data-key="s-rules" ${op('s-rules')}><summary>${t('Okul kuralları')}</summary>
    <div class="grid2"><label class="f">${t('Şartlı geçme ortalaması')}<input id="sPass" type="number" inputmode="numeric" min="0" max="100" value="${st.passAvg}"></label>
    <label class="f">${t('Koşulsuz geçme ortalaması')}<input id="sPassFull" type="number" inputmode="numeric" min="0" max="100" value="${st.passFull}"></label></div>
    <div class="grid2"><label class="f">${t('Final en az')}<input id="sFinalMin" type="number" inputmode="numeric" min="0" max="100" value="${st.finalMin}"></label>
    <label class="f">${t('Yeni derslerde vize etkisi (%)')}<input id="sVizeW" type="number" inputmode="numeric" min="0" max="90" value="${st.vizeW}"></label></div>
    <p class="muted small">${t('Ortalaman şartlı geçme notu ile koşulsuz geçme notu arasındaysa dersi şartlı geçersin. Yeni eklediğin derslere vize ve final hazır gelir; başka notları dersin ayrıntısından eklersin.')}</p>
    <label class="chk"><input type="checkbox" id="sExcused" ${st.countExcused?'checked':''}> ${t('Raporlu günler devamsızlığa sayılsın')}</label>
    <details data-key="s-scale" ${op('s-scale')}><summary>${t('Harf notu tablosu')}</summary><p class="muted small" style="padding-block:4px 8px">${t('Her harf için en düşük puanı ve katsayısını gir. Okulunun tablosu farklıysa değiştir.')}</p>
      <div class="scale scale-h"><span>${t('Harf')}</span><span>${t('En düşük puan')}</span><span>${t('Katsayı')}</span></div>
      <div class="list" style="gap:6px">${st.scale.map((r,i)=>`<div class="scale"><input value="${esc(r[0])}" maxlength="3" data-scale="${i}" data-p="0" aria-label="${t('Harf')} ${i+1}"><input type="number" inputmode="numeric" value="${r[1]}" data-scale="${i}" data-p="1" aria-label="${t('En düşük puan')} ${esc(r[0])}"><input type="number" inputmode="decimal" step="0.5" value="${r[2]}" data-scale="${i}" data-p="2" aria-label="${t('Katsayı')} ${esc(r[0])}"></div>`).join('')}</div></details>
  </details>`;
  g1+=`<details class="sheet" data-key="s-hol" ${op('s-hol')}><summary>${t('Tatiller')}</summary>
    <label class="chk"><input type="checkbox" id="sOfficial" ${st.official?'checked':''}> ${t('Resmi tatilleri otomatik uygula')}</label>
    <p class="muted small">${t('Tatil günlerindeki dersler devamsızlığa yazılmaz ve bekleyen yoklamalarda çıkmaz. Arife günleri 13:00\'ten sonrası tatil sayılır.')}</p>
    ${hols.length?`<div>${hols.slice(0,4).map(holRow).join('')}</div>`+(hols.length>4?`<details data-key="s-hol-all" ${op('s-hol-all')}><summary>${t('Tüm tatiller ({n})',{n:hols.length})}</summary>${hols.slice(4).map(holRow).join('')}</details>`:''):`<div class="muted small">${t('Yaklaşan tatil yok.')}</div>`}
    <div class="sep"></div><div class="label">${t('Okulun verdiği tatil ekle (kar tatili, idari izin…)')}</div>
    <label class="f">${t('Açıklama')}<input id="hName" maxlength="40" placeholder="${t('Örn. Kar tatili')}" autocomplete="off"></label>
    <div class="grid2"><label class="f">${t('Başlangıç')}<input id="hFrom" type="date"></label><label class="f">${t('Bitiş')}<input id="hTo" type="date"></label></div>
    <div><button data-act="addHoliday">${t('Tatili ekle')}</button></div></details>`;
  /* 2. Görünüm ve bildirimler */
  let g2=`<div class="sheet"><h3>${t('Görünüm')}</h3>
    <div class="label">${t('Tema')}</div>${seg('theme',st.theme,[['auto',t('Telefona göre')],['light',t('Açık')],['dark',t('Koyu')]],t('Tema'))}
    <div class="label">${t('Yazı boyutu')}</div>${seg('fs',st.fs,[['n',t('Normal')],['l',t('Büyük')],['xl',t('Çok büyük')]],t('Yazı boyutu'))}
    <div class="label">${t('Dil')}</div>${seg('lang',LANG(),[['tr','Türkçe'],['en','English']],t('Dil'))}</div>`;
  g2+=`<div class="sheet"><h3>${t('Bildirimler')}</h3>`+(IS_APP&&notifState!=='unsupported'?
    `${notifState==='granted'?`<p class="chip ok" style="align-self:flex-start">${t('Bildirimler açık.')}</p>`:notifState==='denied'?`<p class="muted small">${t('Bildirim izni verilmedi. Telefonun Ayarlar > Uygulamalar > Yoklama Defteri > Bildirimler bölümünden açabilirsin.')}</p><div><button data-act="askNotif">${t('Bildirimlere izin ver')}</button></div>`:`<div><button class="primary" data-act="askNotif">${t('Bildirimlere izin ver')}</button></div>`}
    <label class="chk"><input type="checkbox" data-notif="end" ${st.notif.end?'checked':''}> ${t('Ders bitince yoklamayı hatırlat')}</label>
    <label class="chk"><input type="checkbox" data-notif="exam" ${st.notif.exam?'checked':''}> ${t('Sınav ve ödevleri bir gün önce hatırlat')}</label>
    <label class="chk"><input type="checkbox" data-notif="risk" ${st.notif.risk?'checked':''}> ${t('Devamsızlık hakkım azalınca uyar')}</label>`
    :`<p class="muted small">${t('Bildirimler Android uygulamasında çalışır. iPhone ve tarayıcıda hatırlatmaları Bugün sayfasında görürsün.')}</p>`)+`</div>`;
  /* 3. Verilerim */
  let g3=`<div class="sheet"><h3>${t('Sınıfla program paylaş')}</h3><p class="muted small">${t('Programını QR koda ya da metne çevir. Arkadaşların okutunca aynı dersler onların telefonuna gelir. Okul tatilleri de gider; yoklama kayıtların ve notların paylaşılmaz.')}</p>
    <div class="row"><button data-act="shareCode">${t('Programımı paylaş')}</button><button data-act="importCode">${t('Kod yükle')}</button></div></div>`;
  g3+=`<div class="sheet"><h3>${t('Dönem raporu')}</h3><p class="muted small">${t('Devamsızlıklarını, notlarını ve ortalamanı tek sayfada gör; PDF olarak kaydet ya da yazdır. Excel için CSV de alabilirsin.')}</p>
    <div class="row"><button data-act="report">${t('Dönem raporu (PDF)')}</button>${canSaveFile()?`<button class="ghost" data-act="csv">${t('Excel için CSV')}</button>`:''}</div></div>`;
  g3+=`<div class="sheet"><h3>${t('Yedek')}</h3><p class="muted small">${t('Verilerin sadece bu cihazda durur. Telefon değiştirmeden önce yedek al.')} <strong>${S.lastBackup?t('Son yedek: {d}.',{d:relDate(ymd(new Date(S.lastBackup)))}):t('Henüz yedek almadın.')}</strong></p>
    <div class="row">${canSaveFile()?`<button data-act="backupFile">${t('Dosya olarak kaydet')}</button>`:''}<label class="btn">${t('Dosyadan yükle')}<input type="file" accept=".json,.txt,application/json,text/plain" id="restoreFile"></label></div>
    <div class="row"><button class="ghost sm" data-act="backupOut">${t('Metin olarak kopyala')}</button><button class="ghost sm" data-act="backupIn">${t('Metinden yükle')}</button></div></div>`;
  if(!IS_APP)g3+=`<details class="sheet" data-key="s-install" ${op('s-install')}><summary>${t('Telefona yükle')}</summary>${installEvt?`<div><button class="primary" data-act="install">${t('Bu cihaza yükle')}</button></div>`:''}<p class="muted small">${t('iPhone (Safari): Paylaş düğmesi, sonra “Ana Ekrana Ekle”.')}<br>${t('Android (Chrome): ⋮ menüsü, sonra “Uygulamayı yükle”.')}<br>${t('Bilgisayar (Chrome, Edge): adres çubuğundaki yükle simgesi.')}</p></details>`;
  g3+=`<details class="sheet" data-key="s-priv" ${op('s-priv')}><summary>${t('Gizlilik')}</summary><p class="muted small">${t('Yoklama Defteri hesap istemez ve kişisel veri toplamaz. Girdiğin dersler, yoklamalar, notlar ve fotoğraflar yalnızca bu cihazda saklanır, hiçbir sunucuya gönderilmez. Uygulamayı silersen veya tarayıcı verilerini temizlersen veriler de silinir, bu yüzden ara sıra yedek al.')}</p></details>`;
  g3+=`<details class="sheet" data-key="s-reset" ${op('s-reset')}><summary>${t('Sıfırla')}</summary>${resetAsk?`<p class="small">${t('Bütün dersler, yoklamalar, notlar ve tarihler silinecek. Bu geri alınamaz.')}</p><div class="row"><button class="danger" data-act="resetYes">${t('Evet, hepsini sil')}</button><button class="ghost" data-act="resetNo">${t('Vazgeç')}</button></div>`:`<div class="row"><button class="danger" data-act="resetAsk">${t('Tüm verileri sil')}</button><button data-act="loadSample">${t('Örnek verilere dön')}</button></div>`}</details>`;
  const lookSub=[{auto:t('Telefona göre'),light:t('Açık'),dark:t('Koyu')}[st.theme],LANG()==='en'?'English':'Türkçe',IS_APP?(notifState==='granted'?t('Bildirimler açık.').replace('.',''):t('Bildirimler kapalı')):''].filter(Boolean).join(' · ');
  $('#v-ayarlar').innerHTML=
    group('g-term',t('Dönem ve kurallar'),`${esc(S.term.name)} · ${t('{n} hafta',{n:S.term.weeks})}`,g1)+
    group('g-look',t('Görünüm ve bildirimler'),lookSub,g2)+
    group('g-data',t('Verilerim'),t('Paylaş, rapor, yedek, gizlilik'),g3)+
    `<p class="muted small" style="text-align:center">Yoklama Defteri ${APPVER} · ${t('Geliştiren: Hilal İsen')} · <button class="linkish" data-act="whatsNew">${t('Yenilikler')}</button></p>`;
}

