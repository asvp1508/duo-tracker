/* ---------- private reflection ----------
   Never stored in S (S is readable by your duo). Lives in people/<uid>/private/r-<date>,
   which the Firestore rules let only the owner read or write. Local cache: KEY+".refl". */
const MOODS=[["1","😞","Rough"],["2","😕","Meh"],["3","😐","Okay"],["4","🙂","Good"],["5","😄","Great"]];
let RF={e:{},dirty:{}},rfState="",rfT=null,rfDay="",rfBusy=false;
function rfLoad(){RF=lsGet(".refl",null)||{};RF.e=RF.e||{};RF.dirty=RF.dirty||{};rfDay=today();rfState="";rfMig={};RK={};rkCur="";rkDoc=null;rkKnown=false;rkCode="";rkStale=false;rfDocs={};rfLost={};clearTimeout(rkGo)}
const rfStore=()=>lsSet(".refl",RF);
const rfCol=()=>db.collection("people/"+me+"/private");
const rfHas=x=>!!(x&&!x.del&&(x.mood||String(x.went||"").trim()||String(x.change||"").trim()||String(x.text||"").trim()));
function rfMsg(){const n=Object.keys(RF.dirty).length;if(n&&rfStuck().length&&rfState!=="rules")return "Not in your account yet, only on this device. Trying again…";if(n&&!rkCur&&Object.keys(RF.dirty).some(d=>rfHas(RF.e[d])))return rkStale?"Saved on this device. It goes to your account once your earlier passcode opens your key (see above).":"Saved on this device. It goes to your account, encrypted, once you're online.";return rfState==="rules"?"Saved on this device only. Private syncing needs a one-time Firebase rules update.":rfState==="off"?"Saved on this device. It syncs when you're back online.":n?"Saving…":"Saved privately"}
function rfMark(){const el=document.getElementById("rfMark");if(el)el.textContent=rfMsg()}
function rfEdit(d,f,v){const x=RF.e[d]=RF.e[d]&&!RF.e[d].del?RF.e[d]:{date:d};x[f]=v;x.updated=Date.now();RF.dirty[d]=1;rfStore();rfMark();clearTimeout(rfT);rfT=setTimeout(rfFlush,1200)}
/* A write that never gets an answer (phone froze, connection died quietly) used to keep rfBusy on for good, so every
   later entry just waited behind it and never went out. Now each write gives up after 20s and the whole flush tries
   again in 30s (writing the same entry twice is harmless). Anything still unsent after a few minutes shows a warning. */
async function rfFlush(){
  if(!db||!me)return;if(rfBusy){clearTimeout(rfT);rfT=setTimeout(rfFlush,800);return}rfBusy=true;const uid0=me,R=RF;
  try{
    for(const d of Object.keys(R.dirty)){if(me!==uid0)break;const x=R.e[d],u=x&&x.updated,ref=db.collection("people/"+uid0+"/private").doc("r-"+d);
      if(rfHas(x)&&!(rkCur&&RK[rkCur]))continue;/* never sent unsealed: waits on this device until the key is open */
      await liveWait(rfHas(x)?ref.set(await rfSeal(x,d)):ref.delete(),2e4);
      if(R.e[d]===x&&(!x||x.updated===u)){delete R.dirty[d];if(!rfHas(x))delete R.e[d]}
    }
    if(R===RF)rfState="";
  }catch(e){if(R===RF)rfState=e&&e.code==="permission-denied"?"rules":"off";clearTimeout(rfT);rfT=setTimeout(rfFlush,3e4)}
  rfBusy=false;if(R!==RF||me!==uid0)return;rfStore();rfMark();const was=rfStuckN;if(tab==="today"&&!peek&&rfStuck().length!==was)render();
}
setInterval(()=>{if(db&&me&&!rfBusy&&Object.keys(RF.dirty).length)rfFlush()},6e4);
/* entries this device still hasn't got into your account, a few minutes after you wrote them */
let rfStuckN=0;
function rfStuck(){const n=Date.now(),l=Object.keys(RF.dirty).filter(d=>rfHas(RF.e[d])&&rfMig[d]!==RF.e[d].updated&&n-(RF.e[d].updated||0)>18e4).sort();rfStuckN=l.length;return l}
function rfStuckCard(){
  if(peek)return "";const l=rfStuck();if(!l.length)return "";
  return `<div class="card wide rfwarn" role="alert"><b>🪷 Your reflection${l.length>1?"s":""} for ${esc(l.map(niceDate).join(", "))} ${l.length>1?"haven't":"hasn't"} reached your account yet</b><p class="mute" style="margin:4px 0 10px">${rfState==="rules"?"Your account was refused permission to save it.":"This device couldn't get it through."} It's safe on this device, so don't clear the browser or sign out here. Keep the app open while online and tap Try again.</p><button class="go" data-act="rfRetry">Try again</button></div>`;
}
/* Reflections an earlier Google account left on this device (written there but never in your restore, e.g. on the day you
   moved). Only offered when this account's data came from that account (they share item ids, which are random), so
   someone else who once signed in on this device can't pull another person's reflections into theirs. */
const pplIds=new Set();let pplReady=false;
function rfStray(){
  if(!me||!pplReady||loading)return [];const out=[],done=lsGet(".strayDone",{}),mine=sIds(S);if(mine.size<3)return out;
  let keys=[];try{keys=Object.keys(localStorage)}catch(e){return out}
  keys.forEach(k=>{const m=/^duoTracker\.v1\.([^.]+)\.refl$/.exec(k);if(!m||m[1]===me)return;const u=m[1];
    if(pplIds.has(u)&&movedTo[u]!==me)return;
    const v=lsGetRaw(k),es=v&&v.e?Object.values(v.e).filter(x=>rfHas(x)&&/^\d{4}-\d\d-\d\d$/.test(x.date||"")):[];
    const fresh=es.filter(x=>{const l=RF.e[x.date];return (+x.updated||0)>(+done[u]||0)&&(!rfHas(l)||(+x.updated||0)>(+l.updated||0))});
    if(!fresh.length)return;
    let old=null;try{old=JSON.parse(localStorage.getItem("duoTracker.v1."+u))}catch(e){}
    const o=sIds(old||{});let same=0;o.forEach(i=>{if(mine.has(i))same++});if(same<3)return;
    out.push({u,e:fresh.sort((a,b)=>a.date<b.date?-1:1)});
  });
  return out;
}
function sIds(X){const s=new Set();for(const k in X){const a=X[k];if(Array.isArray(a))a.forEach(o=>{if(o&&typeof o.id==="string"&&o.id.length>=6)s.add(o.id)})}return s}
function rfStrayCard(){
  if(peek)return "";const st=rfStray();if(!st.length)return "";const ds=[...new Set(st.flatMap(x=>x.e.map(e=>e.date)))].sort();
  return `<div class="card wide rfwarn"><b>🪷 Found ${ds.length} reflection${ds.length>1?"s":""} from your old Google account on this device</b><p class="mute" style="margin:4px 0 10px">${esc(ds.map(niceDate).join(", "))}. ${ds.length>1?"They were":"It was"} written on the old account and never made it into this one. Bring ${ds.length>1?"them":"it"} in? ${ds.length>1?"They stay":"It stays"} private to you.</p><div class="row"><button class="go" data-act="rfStrayIn">Bring ${ds.length>1?"them":"it"} in</button><button data-act="rfStrayNo">Not now</button></div></div>`;
}
function rfStrayDone(st){const done=lsGet(".strayDone",{});st.forEach(x=>{done[x.u]=Math.max(+done[x.u]||0,...x.e.map(e=>+e.updated||0))});lsSet(".strayDone",done)}
function rfListen(){
  return rfCol().onSnapshot(ps=>{
    if(ps.metadata&&ps.metadata.hasPendingWrites)return;
    const seen={};let ch=false;
    const lk=ps.docs.find(doc=>doc.id==="lock"),hadL=rlHas(),knew=rlKnown,wasO=rlOpen;rlTake(lk?lk.data():null,!!(ps.metadata&&ps.metadata.fromCache));if((rlHas()!==hadL||rlKnown!==knew||wasO!==rlOpen)&&!rlOpen)setTimeout(render,0);
    const kd=ps.docs.find(doc=>doc.id==="key");rkTake(kd?kd.data():null,!!(ps.metadata&&ps.metadata.fromCache));
    const docs={};ps.docs.forEach(doc=>{const c=doc.data()||{},d=c.date;if(!d||!/^\d{4}-\d\d-\d\d$/.test(d))return;seen[d]=1;docs[d]=c});rfDocs=docs;
    for(const d in RF.e)if(!seen[d]&&!RF.dirty[d]&&!(ps.metadata&&ps.metadata.fromCache)){delete RF.e[d];ch=true}
    const was=rfState;rfState="";if(ch)rfStore();rfRun();
    if(Object.keys(RF.dirty).length)rfFlush();
    if(tab==="reflect"&&(ch||was)){const ae=document.activeElement;if(ae&&ae.dataset&&ae.dataset.rf&&ae.tagName==="TEXTAREA")rfMark();else if(!(ae&&ae.closest&&ae.closest(".rlform")))render()}
  },e=>{rfState=e&&e.code==="permission-denied"?"rules":"off";if(rfState==="rules"&&!rlKnown){rlKnown=true;render()}if(tab==="reflect")rfMark();liveErr(e)});
}
function rfMerge(arr){if(!Array.isArray(arr))return 0;let n=0;arr.forEach(c=>{if(!c||!/^\d{4}-\d\d-\d\d$/.test(c.date||""))return;const l=RF.e[c.date];if(!rfHas(l)||(c.updated||0)>(l.updated||0)){RF.e[c.date]={date:c.date,mood:String(c.mood||""),went:String(c.went||""),change:String(c.change||""),text:String(c.text||""),updated:Date.now()};RF.dirty[c.date]=1;n++}});if(n){rfStore();rfFlush()}return n}
