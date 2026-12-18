/* ================= sayfalar ================= */
const STATUS={present:'Geldim',absent:'Gelmedim',excused:'Raporlu',cancelled:'Ders yapılmadı'};
const TYPES={sinav:'Sınav',odev:'Ödev',proje:'Proje',quiz:'Quiz'};
const stChip=s=>s==='present'?'ok':s==='cancelled'?'mute':s==='excused'?'warn':'bad';
function marks(cid,date,start,hours){
  const a=`data-c="${cid}" data-d="${date}" data-s="${esc(start)}" data-h="${hours}"`;
  return `<div class="marks"><button class="sm b-present m" data-act="mark" data-st="present" ${a}>${t('Geldim')}</button><button class="sm b-absent m" data-act="mark" data-st="absent" ${a}>${t('Gelmedim')}</button><button class="sm ghost m" data-act="more" aria-label="${t('Diğer seçenekler')}">${t('Diğer')}</button><button class="sm b-excused x" data-act="mark" data-st="excused" ${a}>${t('Raporlu')}</button><button class="sm b-cancel x" data-act="mark" data-st="cancelled" ${a}>${t('Ders yapılmadı')}</button><button class="sm ghost x" data-act="more">${t('Geri')}</button></div>`;
}
