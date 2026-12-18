/* ================= veri ================= */
const APPVER='{{SURUM}}';  /* kaynak/surum.json dosyasından gelir */
const SCALE=[['AA',90,4],['BA',85,3.5],['BB',80,3],['CB',75,2.5],['CC',70,2],['DC',60,1.5],['DD',50,1],['FD',40,.5],['FF',0,0]];
function termName(start){const d=parse(start),y=d.getFullYear(),m=d.getMonth();return m>=7?`${y}-${y+1} Güz`:m===0?`${y-1}-${y} Güz`:`${y-1}-${y} Bahar`}
function defaultTermStart(){const n=new Date(),m=n.getMonth(),y=n.getFullYear();if(m>=8)return y+'-09-21';if(m===0)return (y-1)+'-09-21';return y+'-02-15'}
function defComps(w){w=Math.min(90,Math.max(0,Number(w)||40));return[{id:uid(),n:t('Vize'),w,v:null},{id:uid(),n:t('Final'),w:100-w,v:null,fin:true}]}
function blank(){const st=defaultTermStart();return{v:4,isSample:false,created:Date.now(),profile:{name:'',school:''},term:{name:termName(st),start:st,weeks:15},
  settings:{theme:'auto',fs:'n',lang:'tr',passAvg:50,passFull:60,finalMin:50,vizeW:40,countExcused:true,official:true,acad:'bingol-2026',examMode:false,gpaTarget:null,notif:{end:true,exam:true,risk:true},scale:SCALE.map(x=>x.slice())},
  holidays:[],acad:[],courses:[],log:[],events:[],study:[],timer:null,archive:[],seen:APPVER,lastBackup:null,backupSnooze:0}}
function sample(){
  const s=blank();s.isSample=true;
  const t0=today(),td=parse(t0);const mon=addDays(t0,-((td.getDay()+6)%7)-7*9);s.term.start=mon;s.term.name=termName(mon);
  const cm=(arr)=>arr.map(([n,w,v,fin])=>({id:uid(),n,w,v:v??null,...(fin?{fin:true}:{})}));
  const c=(name,color,room,slots,credit,comps,absMax=4,lab=null)=>({id:uid(),name,teacher:'',room,color,absMax,absUnit:'ders',credit,slots,comps:cm(comps),but:null,lab,notes:[]});
  s.courses=[
    c('Web Tasarım Temelleri',0,'Lab 1',[{day:1,start:'09:00',hours:3,kind:'t'}],5,[['Vize',30,72],['Proje',20],['Final',50,null,1]]),
    c('Nesne Tabanlı Programlama',3,'Lab 2',[{day:2,start:'10:00',hours:4,kind:'t'}],6,[['Vize',40],['Final',60,null,1]]),
    c('Mikrobilgisayar',1,'Lab 3',[{day:3,start:'13:00',hours:2,kind:'t'},{day:5,start:'14:00',hours:2,kind:'u'}],4,[['Vize',30,64],['Laboratuvar',20,80],['Final',50,null,1]],4,{absMax:2,absUnit:'ders'}),
    c('İşletme Yönetimi',2,'D-104',[{day:4,start:'09:00',hours:2,kind:'t'}],3,[['Vize',40,45],['Final',60,null,1]]),
    c('İngilizce',4,'D-201',[{day:4,start:'13:00',hours:2,kind:'t'},{day:5,start:'10:00',hours:2,kind:'t'}],4,[['Vize',40,88],['Final',60,76,1]],8),
  ];
  s.courses[1].notes=[{id:uid(),text:'Otopark projesinde sınıf diyagramı bir sonraki derse kadar teslim edilecek.',date:addDays(t0,-6)}];
  const plan={0:[2,5,8],1:[3,6],2:[1,6],3:[1,2,3,4,5],4:[4]};
  s.courses.forEach((co,ci)=>{let k=0;
    for(let d=diffDays(s.term.start,t0);d>=3;d--){const date=addDays(t0,-d),wd=parse(date).getDay();
      co.slots.filter(sl=>sl.day===wd).forEach(sl=>{k++;const st=(plan[ci]||[]).includes(k)?'absent':(ci===2&&k===3?'excused':'present');
        s.log.push({id:uid(),courseId:co.id,date,slotStart:sl.start,hours:sl.hours,status:st,kind:sl.kind})})}});
  const ws=addDays(t0,-((td.getDay()+6)%7));
  s.events=[
    {id:uid(),type:'odev',courseId:s.courses[0].id,title:'Portfolyo sayfası teslimi',date:addDays(t0,2),time:'23:59',done:false},
    {id:uid(),type:'sinav',courseId:s.courses[3].id,title:'Final',date:addDays(ws,10),time:'10:00',done:false},
    {id:uid(),type:'sinav',courseId:s.courses[1].id,title:'Final',date:addDays(ws,10),time:'14:00',done:false},
    {id:uid(),type:'quiz',courseId:s.courses[4].id,title:'Unit 7 quiz',date:addDays(ws,8),time:'10:00',done:false},
    {id:uid(),type:'proje',courseId:s.courses[1].id,title:'Otopark projesi sunumu',date:addDays(t0,13),time:'',done:false},
    {id:uid(),type:'quiz',courseId:s.courses[4].id,title:'Unit 6 quiz',date:addDays(t0,-4),time:'',done:true}];
  s.study=[];[[3,1,50],[1,2,95],[0,0,30],[2,8,60],[1,9,40],[0,15,80],[3,16,45],[4,22,30],[2,23,70],[1,30,55],[0,36,25],[1,44,90]].forEach(([ci,ago,m])=>s.study.push({id:uid(),courseId:s.courses[ci].id,date:addDays(t0,-ago),mins:m}));
  s.archive=[{id:uid(),name:'2025-2026 Bahar',start:'2026-02-16',weeks:15,results:[
    {name:'Algoritma ve Programlama',credit:6,avg:78,letter:'CB',coef:2.5,status:'pass',abs:2,absMax:4,unit:'ders'},
    {name:'Veri Tabanı',credit:5,avg:84,letter:'BB',coef:3,status:'pass',abs:1,absMax:4,unit:'ders'},
    {name:'Matematik II',credit:4,avg:55,letter:'DD',coef:1,status:'cond',abs:3,absMax:4,unit:'ders'}]}];
  s.lastBackup=Date.now();
  return s;
}
function migrate(o){const s=blank();s.isSample=!!o.isSample;s.term.weeks=Number(o.weeks)||14;
  s.courses=(o.courses||[]).map((c,i)=>({id:c.id,name:c.name,teacher:'',room:'',color:i%8,limit:c.limit??30,vizeW:40,slots:c.slots||[],grades:{}}));
  s.log=(o.log||[]).map(l=>({...l}));s.events=(o.events||[]).map(e=>({...e,time:'',done:false}));
  const first=s.log.map(l=>l.date).sort()[0];if(first)s.term.start=first;return s}
function normAbs(o,slots,weeks){
  if(o.absMax==null){const wk=slots.reduce((a,x)=>a+x.hours,0);o.absMax=Math.floor(wk*weeks*(o.limit??30)/100);o.absUnit='saat'}
  o.absMax=Math.max(0,Number(o.absMax)||0);o.absUnit=o.absUnit==='saat'?'saat':'ders';delete o.limit;return o}
function normalize(s){
  const b=blank(),wasV=Number(s.v)||2;
  s.v=4;s.profile={...b.profile,...(s.profile||{})};s.term={...b.term,...(s.term||{})};if(!s.term.name)s.term.name=termName(s.term.start);
  s.settings={...b.settings,...(s.settings||{})};s.settings.notif={...b.settings.notif,...(s.settings.notif||{})};
  if(!Array.isArray(s.settings.scale)||s.settings.scale.length!==9)s.settings.scale=SCALE.map(x=>x.slice());
  s.courses=(s.courses||[]).map((c,i)=>{
    const o={teacher:'',room:'',color:i%8,credit:0,notes:[],but:null,lab:null,...c,slots:(c.slots||[]).map(x=>({day:Number(x.day),start:x.start||'09:00',hours:Number(x.hours)||1,kind:x.kind==='u'?'u':'t'}))};
    normAbs(o,o.slots,s.term.weeks);
    if(o.lab&&o.lab.absMax!=null){o.lab={absMax:Math.max(0,Number(o.lab.absMax)||0),absUnit:o.lab.absUnit==='saat'?'saat':'ders',absSrc:o.lab.absSrc||null}}else{o.lab=null;o.slots.forEach(x=>x.kind='t')}
    if(!Array.isArray(o.comps)){const w=num(o.vizeW)??s.settings.vizeW,g=o.grades||{};
      o.comps=[{id:uid(),n:'Vize',w,v:num(g.vize)},{id:uid(),n:'Final',w:100-w,v:num(g.final),fin:true}];o.but=num(g.but)}
    o.comps=o.comps.filter(x=>x&&x.n!=null).map(x=>({id:x.id||uid(),n:String(x.n).slice(0,30),w:Math.max(0,Number(x.w)||0),v:num(x.v),...(x.fin?{fin:true}:{})}));
    delete o.grades;delete o.vizeW;o.notes=Array.isArray(o.notes)?o.notes:[];return o});
  s.holidays=(s.holidays||[]).filter(h=>h&&h.from);s.acad=(s.acad||[]).filter(h=>h&&h.from);s.log=s.log||[];s.events=(s.events||[]).map(e=>({time:'',done:false,...e}));
  s.study=Array.isArray(s.study)?s.study:[];s.archive=Array.isArray(s.archive)?s.archive:[];if(s.timer&&!s.timer.startedAt)s.timer=null;
  if(!s.created){const f=s.log.map(l=>l.date).sort()[0];s.created=f?parse(f).getTime():Date.now()}
  if(s.lastBackup===undefined)s.lastBackup=null;if(!s.backupSnooze)s.backupSnooze=0;
  return s;
}
function load(){
  try{const r=localStorage.getItem(KEY);if(r){const d=JSON.parse(r);if(d&&d.courses)return{s:normalize(d),fresh:false}}}catch(e){}
  try{const r=localStorage.getItem(OLDKEY);if(r){const d=JSON.parse(r);if(d&&d.courses)return{s:normalize(migrate(d)),fresh:false}}}catch(e){}
  return{s:sample(),fresh:true};
}
let S=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast(t('Kaydedilemedi'))}}
const loaded=load();S=loaded.s;

