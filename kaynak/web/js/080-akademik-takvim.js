/* ================= akademik takvim ================= */
const ACAD_TPL={'bingol-2026':{name:'Bingöl Üniversitesi 2026–2027',terms:[['2026-09-21',15,'2026-2027 Güz'],['2027-02-15',16,'2026-2027 Bahar']],items:[
  ['2026-09-21','2026-09-21','Güz yarıyılı derslerin başlaması','start'],['2026-10-02','2026-10-02','Ders ekleme-bırakma','info'],
  ['2026-11-07','2026-11-15','Güz ara sınavları (vize)','exam'],['2027-01-03','2027-01-03','Güz yarıyılı derslerin sona ermesi','info'],
  ['2027-01-04','2027-01-15','Güz yarıyıl sonu sınavları (final)','exam'],['2027-01-25','2027-01-29','Güz bütünleme sınavları','exam'],
  ['2027-02-05','2027-02-05','Tek ders sınavı','exam'],['2027-02-08','2027-02-12','Bahar ders kayıtları ve katkı payı','info'],
  ['2027-02-15','2027-02-15','Bahar yarıyılı derslerin başlaması','start'],['2027-02-26','2027-02-26','Ders ekleme-bırakma','info'],
  ['2027-04-10','2027-04-18','Bahar ara sınavları (vize)','exam'],['2027-05-31','2027-06-04','Mezuniyet törenleri','info'],
  ['2027-06-06','2027-06-06','Bahar yarıyılı derslerin sona ermesi','info'],['2027-06-07','2027-06-18','Bahar yarıyıl sonu sınavları (final)','exam'],
  ['2027-06-28','2027-07-02','Bahar bütünleme sınavları','exam'],['2027-07-09','2027-07-09','Tek ders sınavı','exam']]}};
function acadItems(){
  const tp=ACAD_TPL[S.settings.acad],out=[];
  if(tp)tp.items.forEach(([from,to,n,kind])=>out.push({from,to,n:t(n),kind,tpl:true}));
  S.acad.forEach(a=>out.push({...a,to:a.to||a.from}));
  return out.sort((a,b)=>a.from.localeCompare(b.from));
}
const acadOn=d=>acadItems().filter(a=>d>=a.from&&d<=a.to);
function examWeekNow(){const t0=today();return acadItems().find(a=>a.kind==='exam'&&t0>=a.from&&t0<=a.to)||null}
function nextExamWeek(){const t0=today();return acadItems().find(a=>a.kind==='exam'&&a.from>t0)||null}

