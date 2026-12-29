/* ---------- saving & sync ----------
   How a save reaches the cloud (flush) is in sync/two-devices.js. */
function partsOf(X){
  const core={...X};LOGS.forEach(k=>delete core[k]);
  const p={core:JSON.stringify(core)},tmp={};
  /* one entry without a real date goes in its own "nodate" part, so it can't stop everything else from saving */
  const mon=(k,e)=>{const m=String(k==="time"?dk(new Date(e.start)):e.date).slice(0,7);return /^\d{4}-\d\d$/.test(m)?m:"nodate"};
  LOGS.forEach(k=>X[k].forEach(e=>{if(!e)return;const m=mon(k,e);(tmp[k+"-"+m]=tmp[k+"-"+m]||[]).push(e)}));
  for(const id in tmp)p[id]=JSON.stringify(tmp[id]);return p;
}
function assemble(docs){
  const core=docs.find(d=>d.id==="core");if(!core)return null;
  let X;try{X=fix(JSON.parse(core.data().json))}catch(e){return null}
  LOGS.forEach(k=>X[k]=[]);
  docs.forEach(d=>{const k=d.id.split("-")[0];if(LOGS.includes(k)){try{X[k].push(...JSON.parse(d.data().json))}catch(e){}}});
  return X;
}
/* The copy on this device is written just after the screen updates, so a tap never waits for it (and straight away if the app is closing). */
let keepT=0;
function keepLocal(){clearTimeout(keepT);keepT=0;try{localStorage.setItem(KEY,JSON.stringify(S));keepShared()}catch(e){setSync("This browser's storage is full")}}
addEventListener("pagehide",()=>{if(keepT)keepLocal()});document.addEventListener("visibilitychange",()=>{if(document.hidden&&keepT)keepLocal()});
function save(){
  snapshotDaily();
  S.updated=Math.max(Date.now(),(S.updated||0)+1); /* always later than the copy it came from, even if this device's clock is behind */
  clearTimeout(keepT);keepT=setTimeout(keepLocal,60);
  clearTimeout(saveT);saveT=setTimeout(()=>{saveT=null;flush()},800);
}
/* ---------- safety nets ---------- */
const lsGet=(k,d)=>{try{const v=localStorage.getItem(KEY+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v));return true}catch(e){return false}};
const getBase=()=>+lsGet(".base",0)||0, setBase=v=>lsSet(".base",v);
let snapped="";// day already kept this session, so the week of copies isn't read again on every tap
function snapshotDaily(){
  if(!me||!S.updated)return;const d=today();if(snapped===KEY+d)return;const sn=lsGet(".snaps",{});snapped=KEY+d;if(sn[d])return;
  sn[d]=JSON.stringify(S);const keys=Object.keys(sn).sort();while(keys.length>7)delete sn[keys.shift()];
  if(!lsSet(".snaps",sn)){delete sn[keys[0]];lsSet(".snaps",sn)}
}
function keepCopy(X,why){const c=lsGet(".copies",[]);c.push({at:Date.now(),why,json:JSON.stringify(X)});while(c.length>3)c.shift();lsSet(".copies",c)}
