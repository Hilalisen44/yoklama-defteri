/* ================= hesaplar: notlar ================= */
function letterOf(avg){const r=Math.round(avg);for(const [l,min,k] of S.settings.scale)if(r>=Number(min))return{l,k:Number(k)};const x=S.settings.scale[S.settings.scale.length-1];return{l:x[0],k:Number(x[2])}}
const finComp=c=>(c.comps||[]).find(x=>x.fin)||null;
const compVal=(c,x)=>x.fin&&num(c.but)!=null?num(c.but):num(x.v);
const totalW=c=>(c.comps||[]).reduce((a,x)=>a+(Number(x.w)||0),0);
function result(c){
  const cs=c.comps||[],tw=totalW(c);if(!cs.length||tw<=0)return null;
  if(cs.some(x=>compVal(c,x)==null))return null;
  const avg=cs.reduce((a,x)=>a+x.w*compVal(c,x),0)/tw,P=S.settings.passAvg,PF=Math.max(P,S.settings.passFull),L=letterOf(avg),fc=finComp(c);
  const finLow=fc&&compVal(c,fc)<S.settings.finalMin;
  let st=finLow?'fail':avg>=PF?'pass':avg>=P?'cond':'fail';
  if(finLow){const z=S.settings.scale[8];L.l=z[0];L.k=Number(z[2])}
  return{avg,letter:L.l,coef:L.k,status:st,but:num(c.but)!=null};
}
/* Kalan bileşenlerden hedef ortalama için gereken not; null: hiç not yok */
function needFor(c,target){
  const cs=c.comps||[],tw=totalW(c);if(!cs.length||tw<=0)return null;
  const rest=cs.filter(x=>compVal(c,x)==null);if(!rest.length)return null;
  const known=cs.filter(x=>compVal(c,x)!=null).reduce((a,x)=>a+x.w*compVal(c,x),0),rw=rest.reduce((a,x)=>a+x.w,0);
  if(rw<=0)return null;
  let n=Math.ceil((target*tw-known)/rw-1e-9);if(rest.some(x=>x.fin))n=Math.max(n,S.settings.finalMin);
  return{n:Math.max(0,n),rest};
}
function partialAvg(c){const cs=(c.comps||[]).filter(x=>compVal(c,x)!=null);const w=cs.reduce((a,x)=>a+x.w,0);return w?cs.reduce((a,x)=>a+x.w*compVal(c,x),0)/w:null}
function gradeInfo(c){
  const P=S.settings.passAvg,PF=Math.max(P,S.settings.passFull),FM=S.settings.finalMin,tw=totalW(c);
  const warnW=Math.abs(tw-100)>0.01?' '+t('Not ağırlıklarının toplamı %{w}; 100 olmalı.',{w:fmt1(tw)}):'';
  const r=result(c);
  if(!r){
    const any=(c.comps||[]).some(x=>compVal(c,x)!=null);
    if(!any)return{k:'info',t:t('İlk notunu girince geçmek için kalan sınavlardan kaç alman gerektiğini hesaplarım.')+warnW,s:t('Not girilmedi')};
    const a=needFor(c,P),b=needFor(c,PF);if(!a)return{k:'info',t:warnW,s:''};
    const one=a.rest.length===1,name=one?a.rest[0].n:a.rest.map(x=>x.n).join(', ');
    if(a.n>100)return{k:'bad',t:t('Kalan notlardan 100 alsan da ortalama {p} olmuyor. Bütünlemeye hazırlan.',{p:P})+warnW,s:t('Bütünlemeye kalıyorsun')};
    let txt;
    if(b.n===a.n)txt=one?t('Geçmek için {c} notundan en az {a} alman gerekiyor.',{c:name,a:a.n}):t('Geçmek için kalan {c} notlarından ortalama en az {a} alman gerekiyor.',{c:name,a:a.n});
    else if(b.n>100)txt=one?t('{c} notundan en az {a} alırsan şartlı geçersin. Koşulsuz geçmek için 100 bile yetmiyor.',{c:name,a:a.n}):t('Kalan {c} notlarından ortalama en az {a} alırsan şartlı geçersin. Koşulsuz geçmek için 100 bile yetmiyor.',{c:name,a:a.n});
    else txt=one?t('{c} notundan en az {a} alırsan şartlı, en az {b} alırsan koşulsuz geçersin.',{c:name,a:a.n,b:b.n}):t('Kalan {c} notlarından ortalama en az {a} alırsan şartlı, en az {b} alırsan koşulsuz geçersin.',{c:name,a:a.n,b:b.n});
    return{k:a.n>=75?'warn':'ok',t:txt+warnW,s:t('{c}: en az {n}',{c:one?name:t('Kalanlar'),n:a.n})};
  }
  const a=fmt1(r.avg),l=r.letter,fc=finComp(c),again=r.but||!fc?'':t(' Bütünleme notunu girersen yeniden hesaplarım.');
  const sLabel={pass:t('Geçtin'),cond:t('Şartlı geçtin'),fail:t('Kaldın')}[r.status];
  const short=t('Ortalama {a} · {l} · {s}',{a,l,s:sLabel});
  if(fc&&compVal(c,fc)<FM)return{k:'bad',t:t('Ortalama {a} ({l}). Kaldın: {w} notu en az {m} olmalı.',{a,l,w:r.but?t('bütünleme'):fc.n,m:FM})+again+warnW,s:short};
  if(r.status==='pass')return{k:'ok',t:t('Ortalama {a} ({l}). Geçtin.',{a,l})+warnW,s:short};
  if(r.status==='cond')return{k:'warn',t:t('Ortalama {a} ({l}). Şartlı geçtin. Şartlı geçtiğin dersin sayılması için dönem not ortalamanın yeterli olması gerekir, okulunun kuralına bak.',{a,l})+warnW,s:short};
  return{k:'bad',t:t('Ortalama {a} ({l}). Kaldın.',{a,l})+again+warnW,s:short};
}
/* Hedef harf: her harf için kalanlardan gereken not */
function letterTargets(c){
  if(result(c)||!(c.comps||[]).length)return null;
  return S.settings.scale.slice(0,7).map(([l,min])=>{const r=needFor(c,Number(min));return r?{l,n:r.n}:null}).filter(Boolean);
}
function gpaOf(rows){let k=0,c=0;rows.forEach(r=>{if(r&&r.credit>0&&r.coef!=null){k+=r.coef*r.credit;c+=r.credit}});return c?k/c:null}
function currentResults(){return S.courses.map(c=>{const r=result(c);return r?{name:c.name,credit:Number(c.credit)||0,avg:r.avg,letter:r.letter,coef:r.coef,status:r.status}:null}).filter(Boolean)}
function allResults(){const rows=[];S.archive.forEach(a=>(a.results||[]).forEach(r=>rows.push({...r,term:a.name})));currentResults().forEach(r=>rows.push({...r,term:S.term.name}));return rows}
function cumulativeGpa(){return gpaOf(allResults())}
/* Hedef ortalamaya ulaşmak için kalan derslerden gereken katsayı */
function gpaPlan(target,cumulative){
  const known=cumulative?allResults():currentResults(),pend=S.courses.filter(c=>!result(c)&&Number(c.credit)>0);
  const kc=known.reduce((a,r)=>a+(r.credit>0&&r.coef!=null?r.credit:0),0),kk=known.reduce((a,r)=>a+(r.credit>0&&r.coef!=null?r.coef*r.credit:0),0);
  const pc=pend.reduce((a,c)=>a+Number(c.credit),0);if(!pc)return{none:true};
  const need=(target*(kc+pc)-kk)/pc,sc=S.settings.scale.slice().sort((a,b)=>a[2]-b[2]);
  const best=pend.slice().sort((a,b)=>b.credit-a.credit)[0];
  if(need>Number(sc[sc.length-1][2])+1e-9)return{impossible:true,need,best};
  const L=sc.find(x=>Number(x[2])>=need-1e-9)||sc[sc.length-1];
  return{need:Math.max(0,need),letter:L[0],coef:Number(L[2]),count:pend.length,best};
}
function weekStart(d){const x=parse(d);return addDays(d,-((x.getDay()+6)%7))}
/* Haftalık yük ve çakışmalar */
function weekLoad(ws){
  const we=addDays(ws,6),evs=S.events.filter(e=>!e.done&&e.date>=ws&&e.date<=we);
  const exams=evs.filter(e=>e.type==='sinav'||e.type==='quiz'),dues=evs.filter(e=>e.type==='odev'||e.type==='proje');
  const byDay={};evs.forEach(e=>byDay[e.date]=(byDay[e.date]||0)+1);
  const busiest=Object.entries(byDay).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];
  const conflicts=[];const ex=exams.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  for(let i=0;i<ex.length;i++)for(let j=i+1;j<ex.length;j++){const a=ex[i],b=ex[j];if(a.date!==b.date)continue;
    conflicts.push({a,b,same:!!a.time&&a.time===b.time})}
  const acad=acadItems().filter(a=>a.kind==='exam'&&a.from<=we&&a.to>=ws);
  return{evs,exams,dues,busiest:busiest&&busiest[1]>1?{date:busiest[0],n:busiest[1]}:null,conflicts,acad};
}


