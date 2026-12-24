/* ---------- The year in one line: the lines and how they're saved ----------
   One sentence a day. Private like Reflect: never in S (your duo can read S), only in people/<uid>/private/yl-<year>, which
   the Firestore rules keep to the owner, plus a copy on this device (KEY+".ylines").
   A year's document holds one field per day, "2027-01-05":{x:the line, t:when it was written}, and is always written with
   merge, so two devices writing different days never overwrite each other. The newest t wins; a removed line is x:"".
   Lines from before 2027 open the 2027 book ("Before it began"). */
const YL_START="2026-12-24",YL_MAX=160;
let YL={e:{},dirty:{}},ylT=null,ylBusy=false,ylState="";
function ylLoad(){YL=lsGet(".ylines",null)||{};YL.e=YL.e||{};YL.dirty=YL.dirty||{};ylState="";clearTimeout(ylT);ui.ylDay="";ui.ylDraft=null}
const ylStore=()=>lsSet(".ylines",YL);
const ylIsDay=d=>/^\d{4}-\d\d-\d\d$/.test(d||"");
const ylHas=d=>!!(YL.e[d]&&YL.e[d].x);
const ylClean=s=>String(s??"").replace(/\s+/g," ").trim().slice(0,YL_MAX);

/* books */
const ylYear=d=>Math.max(2027,+d.slice(0,4));
const ylLines=y=>Object.keys(YL.e).filter(d=>ylHas(d)&&ylYear(d)===y).sort().map(d=>({d,x:YL.e[d].x}));
const ylBooks=()=>[...new Set(Object.keys(YL.e).filter(ylHas).map(ylYear))].sort((a,b)=>b-a);
/* a book is finished once its last line is in, or when its December 31 is over */
const ylDone=y=>{const end=y+"-12-31",t=today();return t>end||(t===end&&ylHas(end))};
function ylRun(L){let best=0,n=0,was="";L.forEach(l=>{n=was&&addDays(was,1)===l.d?n+1:1;was=l.d;best=Math.max(best,n)});return best}

/* saving */
function ylSet(d,text){YL.e[d]={x:ylClean(text),t:Date.now()};YL.dirty[d]=1;ylStore();ylFlush()}
async function ylFlush(){
  if(!db||!me||ylBusy)return;const R=YL,days=Object.keys(R.dirty);if(!days.length)return;
  ylBusy=true;const col=rfCol(),byYear={};days.forEach(d=>{(byYear[ylYear(d)]=byYear[ylYear(d)]||{})[d]={...R.e[d]}});
  try{for(const y in byYear){if(R!==YL)break;
      await liveWait(col.doc("yl-"+y).set(byYear[y],{merge:true}),2e4);
      for(const d in byYear[y])if(R.e[d].t===byYear[y][d].t)delete R.dirty[d]}
    if(R===YL)ylState=""}
  catch(e){if(R===YL)ylState="off"}
  ylBusy=false;if(R!==YL)return;ylStore();ylMark();
  if(Object.keys(R.dirty).length){clearTimeout(ylT);ylT=setTimeout(ylFlush,ylState?3e4:500)}}
const ylMsg=()=>ylState?"Saved on this device. It reaches your account once you're back online.":Object.keys(YL.dirty).length?"Saving…":"Only you can see this.";
function ylMark(){const el=document.getElementById("ylMark");if(el)el.textContent=ylMsg()}
function ylListen(){
  return rfCol().onSnapshot(ps=>{if(ps.metadata&&ps.metadata.hasPendingWrites)return;let ch=false;
    ps.docs.filter(x=>x.id.startsWith("yl-")).forEach(doc=>{const c=doc.data()||{};
      for(const d in c)if(ylIsDay(d)&&(+c[d].t||0)>(YL.e[d]?YL.e[d].t:0)){YL.e[d]={x:ylClean(c[d].x),t:+c[d].t||0};delete YL.dirty[d];ch=true}});
    if(ch)ylStore();ylFlush();if(ch&&["today","reflect"].includes(tab)&&!peek)render()},()=>{})}

/* backups and "Erase everything" */
const ylBackup=()=>Object.keys(YL.e).filter(ylHas).map(d=>({date:d,...YL.e[d]}));
function ylMerge(arr){if(!Array.isArray(arr))return;arr.forEach(c=>{if(!c||!ylIsDay(c.date)||!ylClean(c.x))return;
    if(!ylHas(c.date)||(+c.t||0)>YL.e[c.date].t){YL.e[c.date]={x:ylClean(c.x),t:Date.now()};YL.dirty[c.date]=1}});ylStore();ylFlush()}
function ylWipe(){for(const d in YL.e){YL.e[d]={x:"",t:Date.now()};YL.dirty[d]=1}ylStore();ylFlush()}
