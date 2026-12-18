/* ================= tatiller ================= */
const OFFICIAL=[
  ['2026-10-28','Cumhuriyet Bayramı arifesi',1],['2026-10-29','Cumhuriyet Bayramı'],['2027-01-01','Yılbaşı'],
  ['2027-03-08','Ramazan Bayramı arifesi',1],['2027-03-09','Ramazan Bayramı'],['2027-03-10','Ramazan Bayramı'],['2027-03-11','Ramazan Bayramı'],
  ['2027-04-23','Ulusal Egemenlik ve Çocuk Bayramı'],['2027-05-01','Emek ve Dayanışma Günü'],
  ['2027-05-15','Kurban Bayramı arifesi',1],['2027-05-16','Kurban Bayramı'],['2027-05-17','Kurban Bayramı'],['2027-05-18','Kurban Bayramı'],['2027-05-19','Kurban Bayramı, Atatürk\'ü Anma Gençlik ve Spor Günü'],
  ['2027-07-15','Demokrasi ve Milli Birlik Günü'],['2027-08-30','Zafer Bayramı'],
  ['2027-10-28','Cumhuriyet Bayramı arifesi',1],['2027-10-29','Cumhuriyet Bayramı'],['2028-01-01','Yılbaşı'],
].map(([d,n,half])=>({d,n,half:!!half}));
/* Arife günleri öğleden sonra tatildir: 13:00 ve sonrası başlayan dersler sayılmaz. */
function holidayFor(date,start){
  for(const h of S.holidays)if(date>=h.from&&date<=(h.to||h.from))return h.n||t('Okul tatili');
  if(S.settings.official){const o=OFFICIAL.find(x=>x.d===date);if(o&&(!o.half||!start||start>='13:00'))return t(o.n)}
  return null;
}
function upcomingHolidays(limit){
  const t0=today(),list=[];
  if(S.settings.official)OFFICIAL.forEach(o=>{if(o.d>=t0)list.push({from:o.d,to:o.d,base:o.n.replace(' arifesi',''),n:t(o.n)+(o.half?t(' (öğleden sonra)'):''),official:true})});
  S.holidays.forEach(h=>{if((h.to||h.from)>=t0)list.push({...h,to:h.to||h.from})});
  const merged=[];list.sort((a,b)=>a.from.localeCompare(b.from)).forEach(h=>{const last=merged[merged.length-1];
    if(last&&last.official&&h.official&&last.base.split(',')[0]===h.base.split(',')[0]&&addDays(last.to,1)===h.from){last.to=h.from;last.n=t(last.base.split(',')[0])}
    else merged.push({...h})});
  return limit?merged.slice(0,limit):merged;
}
const rangeText=h=>{if(h.from===h.to)return fmtDate(h.from)+yr(h.from);const a=parse(h.from),n=NM();return (LANG()==='en'?`${n.months[a.getMonth()]} ${a.getDate()}`:`${a.getDate()} ${n.months[a.getMonth()]}`)+' – '+fmtDate(h.to)+yr(h.to)};

