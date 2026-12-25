/* ---------- the old "year in one line" entries: storage only ----------
   The feature was removed Dec 25 2026 and nothing shows these any more. They stay saved, sync, and are still part of
   backups, restores and "Erase everything". Private: never in S, only in people/<uid>/private/yl-<year>, which the
   Firestore rules keep to the owner, plus a copy on this device (KEY+".ylines").
   A year's document holds one field per day, "2027-01-05":{x:the line, t:when it was written}, and is always written with
   merge, so two devices writing different days never overwrite each other. The newest t wins; a removed line is x:"".
   Lines from before 2027 are kept with 2027. */
const YL_MAX=160;
let YL={e:{},dirty:{}},ylT=null,ylBusy=false,ylOff=false;
function ylLoad(){YL=lsGet(".ylines",null)||{};YL.e=YL.e||{};YL.dirty=YL.dirty||{};ylOff=false;clearTimeout(ylT)}
const ylStore=()=>lsSet(".ylines",YL);
const ylIsDay=d=>/^\d{4}-\d\d-\d\d$/.test(d||"");
const ylHas=d=>!!(YL.e[d]&&YL.e[d].x);
const ylClean=s=>String(s??"").replace(/\s+/g," ").trim().slice(0,YL_MAX);

const ylYear=d=>Math.max(2027,+d.slice(0,4));

/* saving */
async function ylFlush(){
  if(!db||!me||ylBusy)return;const R=YL,days=Object.keys(R.dirty);if(!days.length)return;
  ylBusy=true;const col=rfCol(),byYear={};days.forEach(d=>{(byYear[ylYear(d)]=byYear[ylYear(d)]||{})[d]={...R.e[d]}});
  try{for(const y in byYear){if(R!==YL)break;
      await liveWait(col.doc("yl-"+y).set(byYear[y],{merge:true}),2e4);
      for(const d in byYear[y])if(R.e[d].t===byYear[y][d].t)delete R.dirty[d]}
    if(R===YL)ylOff=false}
  catch(e){if(R===YL)ylOff=true}
  ylBusy=false;if(R!==YL)return;ylStore();
  if(Object.keys(R.dirty).length){clearTimeout(ylT);ylT=setTimeout(ylFlush,ylOff?3e4:500)}}
function ylListen(){
  return rfCol().onSnapshot(ps=>{if(ps.metadata&&ps.metadata.hasPendingWrites)return;let ch=false;
    ps.docs.filter(x=>x.id.startsWith("yl-")).forEach(doc=>{const c=doc.data()||{};
      for(const d in c)if(ylIsDay(d)&&(+c[d].t||0)>(YL.e[d]?YL.e[d].t:0)){YL.e[d]={x:ylClean(c[d].x),t:+c[d].t||0};delete YL.dirty[d];ch=true}});
    if(ch)ylStore();ylFlush()},()=>{})}

/* backups and "Erase everything" */
const ylBackup=()=>Object.keys(YL.e).filter(ylHas).map(d=>({date:d,...YL.e[d]}));
function ylMerge(arr){if(!Array.isArray(arr))return;arr.forEach(c=>{if(!c||!ylIsDay(c.date)||!ylClean(c.x))return;
    if(!ylHas(c.date)||(+c.t||0)>YL.e[c.date].t){YL.e[c.date]={x:ylClean(c.x),t:Date.now()};YL.dirty[c.date]=1}});ylStore();ylFlush()}
function ylWipe(){for(const d in YL.e){YL.e[d]={x:"",t:Date.now()};YL.dirty[d]=1}ylStore();ylFlush()}
