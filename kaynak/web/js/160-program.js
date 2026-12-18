let progView='list';
function renderProgram(){
  const td=parse(today()).getDay();
  let h=`<div class="row between"><h2>${t('Haftalık program')}</h2><div class="row"><button class="sm" data-act="shareCode">${t('Paylaş')}</button><button class="sm" data-act="importCode">${t('Kod yükle')}</button><button class="primary sm" data-act="newCourse">${t('+ Ders')}</button></div></div>`;
  if(!S.courses.length){$('#v-program').innerHTML=h+`<div class="sheet empty"><h3>${t('Program boş')}</h3><p>${t('Ders ekledikçe günlere göre burada sıralanır. Sınıfça aynı programı kullanmak için bir kişi programını paylaşsın, diğerleri kodu yüklesin.')}</p></div>`;return}
  h+=`<div class="seg" role="group"><button data-act="progView" data-v="list" aria-pressed="${progView==='list'}">${t('Liste')}</button><button data-act="progView" data-v="table" aria-pressed="${progView==='table'}">${t('Tablo')}</button></div>`;
  if(progView==='table'){
    const all=[];S.courses.forEach(c=>c.slots.forEach(s=>all.push({c,s})));
    const days=WEEK.filter(d=>d>=1&&d<=5||all.some(x=>x.s.day===d));
    const toM=x=>{const [a,b]=x.split(':').map(Number);return a*60+b};
    let minH=Math.min(...all.map(x=>Math.floor(toM(x.s.start)/60))),maxH=Math.max(...all.map(x=>Math.ceil((toM(x.s.start)+x.s.hours*60)/60)));
    const rowH=52,head=38;
    let g=`<div class="tgrid" style="grid-template-columns:44px repeat(${days.length},minmax(0,1fr));grid-template-rows:${head}px repeat(${maxH-minH},${rowH}px)"><div class="hd"></div>`+days.map(d=>`<div class="hd ${d===td?'today':''}">${NM().short[d]}</div>`).join('');
    for(let hr=minH;hr<maxH;hr++){g+=`<div class="hr" style="grid-row:${hr-minH+2};grid-column:1">${pad(hr)}:00</div>`;days.forEach((d,i)=>g+=`<div class="cell" style="grid-row:${hr-minH+2};grid-column:${i+2}"></div>`)}
    all.forEach(({c,s})=>{const i=days.indexOf(s.day);if(i<0)return;const top=head+(toM(s.start)-minH*60)/60*rowH,hh=s.hours*rowH;
      g+=`<button class="tb" data-act="editCourse" data-c="${c.id}" style="--c:${col(c.color)};position:absolute;top:${top}px;height:${hh-4}px;left:calc(44px + (100% - 44px) * ${i} / ${days.length});width:calc((100% - 44px) / ${days.length})">${esc(c.name)}<small>${esc(s.start)}${c.room?' · '+esc(c.room):''}</small></button>`});
    h+=`<div class="tablewrap">${g}</div></div>`;
  }else WEEK.forEach(d=>{
    const items=[];S.courses.forEach(c=>c.slots.forEach(s=>{if(s.day===d)items.push({c,s})}));
    if(!items.length&&(d===0||d===6))return;items.sort((a,b)=>a.s.start.localeCompare(b.s.start));
    h+=`<div class="day"><h3>${NM().days[d]}${d===td?` <span class="chip info">${t('Bugün')}</span>`:''}</h3>`+
      (items.length?items.map(({c,s})=>{const st=pStatus(c,hasLab(c)?s.kind:'t');return `<button class="block" style="--c:${col(c.color)}" data-act="editCourse" data-c="${c.id}" aria-label="${t('{n} dersini düzenle',{n:esc(c.name)})}"><span class="time">${esc(s.start)}<small>${t('{n} saat',{n:s.hours})}</small></span><span><strong>${esc(c.name)}${hasLab(c)?` <span class="ptag">${partName(s.kind)}</span>`:''}</strong><span class="muted small">${[c.room,c.teacher].filter(Boolean).map(esc).join(' · ')||t('Derslik eklenmedi')}</span></span><span class="chip ${st.k}">${st.left<0?t('Aşıldı'):t('{n} hak',{n:st.left})}</span></button>`}).join('')
      :`<div class="muted small">${t('Ders yok')}</div>`)+`</div>`});
  $('#v-program').innerHTML=h;
}

