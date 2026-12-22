/* ---------- saving & sync ---------- */
function partsOf(X){
  const core={...X};LOGS.forEach(k=>delete core[k]);
  const p={core:JSON.stringify(core)},tmp={};
  LOGS.forEach(k=>X[k].forEach(e=>{const m=(k==="time"?dk(new Date(e.start)):e.date).slice(0,7);(tmp[k+"-"+m]=tmp[k+"-"+m]||[]).push(e)}));
  for(const id in tmp)p[id]=JSON.stringify(tmp[id]);return p;
}
function assemble(docs){
  const core=docs.find(d=>d.id==="core");if(!core)return null;
  let X;try{X=fix(JSON.parse(core.data().json))}catch(e){return null}
  LOGS.forEach(k=>X[k]=[]);
  docs.forEach(d=>{const k=d.id.split("-")[0];if(LOGS.includes(k)){try{X[k].push(...JSON.parse(d.data().json))}catch(e){}}});
  return X;
}
async function flush(){
  if(!db||!me)return;if(saving){again=true;return}saving=true;
  try{
    const p=partsOf(S),col=db.collection("people/"+me+"/parts");
    for(const id in written)if(!(id in p)&&id!=="chat"&&id!=="call"&&!/^(vn|ph)-/.test(id))p[id]="[]";
    const upd=S.updated,ids=Object.keys(p).filter(id=>id!=="core").concat("core");
    for(const id of ids)if(written[id]!==p[id]){await col.doc(id).set({json:p[id]});written[id]=p[id]}
    setBase(JSON.parse(p.core).updated||upd);
    await db.doc("people/"+me).set({updated:S.updated,name:S.nick||authUser?.displayName||"",photo:authUser?.photoURL||"",email:authUser?.email||""},{merge:true});
    liveOk();setSync("Synced");
  }catch(e){liveErr(e);setSync(e&&e.code==="quota_exceeded"?"Storage full, sync stopped":"Saved on this device, sync failed")}
  saving=false;if(again){again=false;flush()}
}
/* The copy on this device is written just after the screen updates, so a tap never waits for it (and straight away if the app is closing). */
let keepT=0;
function keepLocal(){clearTimeout(keepT);keepT=0;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){setSync("This browser's storage is full")}}
addEventListener("pagehide",()=>{if(keepT)keepLocal()});document.addEventListener("visibilitychange",()=>{if(document.hidden&&keepT)keepLocal()});
function save(){
  snapshotDaily();
  S.updated=Date.now();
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
