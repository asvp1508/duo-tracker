/* ---------- one account on two devices ----------
   written = the parts both this device and the server had last (json by part name), baseU = their updated time. Before a save goes out
   the server is asked whether it still has that copy. If another device saved in between, its copy comes in first (takeParts) and
   the two are put together with merge3, so a phone that was asleep can't wipe what the laptop added. While something here isn't
   saved to the cloud yet, that shared copy is also kept on the device (.basep), so closing the app doesn't break the merge. */
let baseU=0,basepU=-1,sent=[],retryT=0,retryN=0;
/* a screen that fails to draw must not count as a failed save, or stop the listeners from starting */
const drawSafe=()=>{try{render()}catch(e){setTimeout(()=>{throw e})}};
const logDoc=id=>id==="core"||LOGS.includes(id.split("-")[0]);
const isDirty=()=>(S.updated||0)!==baseU;
const partDocs=p=>Object.entries(p).map(([id,json])=>({id,data:()=>({json})}));
const docParts=docs=>Object.fromEntries(docs.filter(d=>logDoc(d.id)).map(d=>[d.id,d.data().json]));
function setShared(p,u){written=p;baseU=u;setBase(u)}
function keepShared(){
  if(!isDirty()){if(basepU>=0){basepU=-1;try{localStorage.removeItem(KEY+".basep")}catch(e){}}return}
  if(basepU===baseU)return;if(lsSet(".basep",{u:baseU,p:written}))basepU=baseU;else try{localStorage.removeItem(KEY+".basep")}catch(e){}}
/* the server's copy, from the listener (which can lag, so older ones are skipped) or straight from the server (sure) */
function takeParts(docs,sure){
  const R=assemble(docs),u=R&&R.updated||0;if(!R||(sure?u===baseU:u<=baseU))return;
  const own=sent.find(x=>x.u===u);if(own){setShared({...written,...own.p},u);keepShared();return}
  let more=false;
  if(isDirty()){const base=assemble(partDocs(written))||blank(),newer=S.updated>u,M=merge3(base,S,R,newer);M.updated=u;more=!mEq(M,R);
    if(last)try{last=JSON.stringify(merge3(base,fix(JSON.parse(last)),R,newer))}catch(e){last=null}
    S=M}
  else{S=R;last=null}
  setShared(docParts(docs),u);if(more)save();else keepLocal();drawSafe()}
/* core first: every save changes it, so if it moves while the rest loads, the next try notices */
async function fetchParts(){
  const col=db.collection("people/"+me+"/parts"),id=firebase.firestore.FieldPath.documentId(),o={source:"server"},core=await col.doc("core").get(o);
  const logs=await Promise.all(LOGS.map(k=>col.where(id,">=",k+"-").where(id,"<",k+".").get(o)));
  return (core.exists?[core]:[]).concat(...logs.map(q=>q.docs))}
/* all parts go in together, and only if the server still has the copy they were made from. Answers true, or the time it has instead. */
function sendParts(p,u,ids){
  const mine=db.doc("people/"+me),col=db.collection("people/"+me+"/parts"),from=baseU;
  return db.runTransaction(async tx=>{const c=await tx.get(col.doc("core"));let now=0;if(c.exists)try{now=JSON.parse(c.data().json).updated||0}catch(e){}
    if(c.exists&&now!==from)return now;
    if(!c.exists)ids=Object.keys(p);
    ids.forEach(id=>tx.set(col.doc(id),{json:p[id]}));
    tx.set(mine,{updated:u,name:S.nick||authUser?.displayName||"",photo:authUser?.photoURL||"",email:authUser?.email||""},{merge:true});return true})}
async function flush(){
  if(!db||!me)return;if(saving){again=true;return}saving=true;clearTimeout(retryT);const who=me;
  try{
    for(let n=0;;n++){
      const p=partsOf(S),u=S.updated||0;for(const id in written)if(!(id in p))p[id]="[]";
      const ids=Object.keys(p).filter(id=>written[id]!==p[id]);sent=[...sent.slice(-4),{u,p}];
      const r=await liveWait(sendParts(p,u,ids),2e4);if(me!==who)return;
      if(r===true){if(baseU<u)setShared(p,u);break}
      if(n>5)throw Error("another device keeps saving");
      if(r!==baseU){const d=await liveWait(fetchParts(),2e4);if(me!==who)return;takeParts(d,true);if(!assemble(d))setShared(docParts(d),r)}
    }
    retryN=0;SAVE_BAD="";keepShared();liveOk();setSync(isDirty()?"Saving…":"Synced");
  }catch(e){if(me===who){SAVE_BAD=saveWhy(e);setSync(navigator.onLine===false?"Offline, showing saved data":saveBadWord());
    /* only a broken database layer needs the listeners looked at; for the rest, leave the chat's connection alone */
    if(liveBroken(e))liveErr(e);retryT=setTimeout(flush,SAVE_BAD==="denied"?6e4:Math.min(6e4,4e3*Math.pow(2,retryN++)))}}
  finally{saving=false}
  if(again){again=false;flush()}}
/* don't sit on a change: send it when the app is hidden, and when it or the internet comes back */
const flushNow=()=>{if(!me||!db||loading)return;if(saveT){clearTimeout(saveT);saveT=null}if(isDirty())flush()};
document.addEventListener("visibilitychange",()=>{if(document.hidden?saveT:isDirty())flushNow()});addEventListener("online",flushNow);
/* opening the app: docs = the parts Firestore gave (maybe its offline copy, so they can be older than what's here) */
function openParts(docs){
  sent=[];baseU=0;basepU=-1;SAVE_BAD="";written={};const R=assemble(docs),ru=R&&R.updated||0,lu=S.updated||0,k=lsGet(".basep",null);
  if(k&&k.p&&k.p.core&&lu>k.u){basepU=k.u;setShared(k.p,k.u);takeParts(docs);if(isDirty())flush();return}
  if(!R){if(lu)flush();return}
  if(lu>ru&&getBase()===lu){setShared(partsOf(S),lu);return} /* all saved, Firestore's offline copy is just behind */
  if(lu>ru&&getBase()===ru){setShared(docParts(docs),ru);flush();return}
  if(lu>ru){keepCopy(S,"Unsynced changes on this device");setTimeout(()=>toast("This device had old changes that never synced. Loaded your synced data and kept a copy in Settings → Backups."),500)}
  S=R;setShared(docParts(docs),ru);keepLocal()}
