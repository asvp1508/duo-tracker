/* ---------- getting a text delivered ----------
   Firestore sends over one long-lived connection. On a phone that connection can be dead without anyone knowing, and a phone locked
   right after Send freezes the app, so a text could sit on the sender's phone until Duo was opened again. So a text that isn't through
   yet also goes out as a plain web request: the moment the app is hidden, and after a few seconds of waiting. arrayUnion makes the
   second copy a no-op.
   A text's time is when Send was tapped. When it reached the server is kept next to it, in la (normal way) or lr (web request) as
   {message id: server time}. The earlier of the two counts, and a gap of LATE_MS or more shows as "arrived 5:15 PM". */
const LATE_MS=3*6e4,STUCK_MS=6e3,UNSENT=new Map();let dlTok="",dlT=0;
const srvMs=v=>v&&typeof v.toMillis==="function"?v.toMillis():0;
function arrivedAt(id){let t=0;for(const c in CHAT)for(const k of ["la","lr"]){const v=srvMs((CHAT[c][k]||{})[id]);if(v&&(!t||v<t))t=v}return t}
const lateTxt=x=>{const a=arrivedAt(x.id);if(!a||a-x.t<LATE_MS)return "";const d=dk(new Date(a));return " · arrived "+(d===dk(new Date(x.t))?"":niceDate(d)+", ")+chatTime(a)};
/* the server time for this text, and out with the ones that came through on time (nothing to show for them) */
function dlStamp(msg){
  const F=firebase.firestore.FieldValue,mine=CHAT[me]||{},at=Object.fromEntries((mine.m||[]).map(x=>[x.id,+x.t])),la={},lr={};
  for(const id of new Set([...Object.keys(mine.la||{}),...Object.keys(mine.lr||{})])){const a=arrivedAt(id);
    if(at[id]&&(!a||a-at[id]>=LATE_MS))continue;if(mine.la&&id in mine.la)la[id]=F.delete();if(mine.lr&&id in mine.lr)lr[id]=F.delete()}
  la[msg.id]=F.serverTimestamp();return Object.keys(lr).length?{la,lr}:{la}}
/* save one new text in my chat doc and keep an eye on it until it's through */
function chatPush(msg){
  const mine=CHAT[me]||(CHAT[me]={m:[],read:0}),full=mine.server&&mine.m.length>=CHAT_MAX,up=dlStamp(msg);
  mine.m=mine.m.concat(msg);if(full)mine.m=mine.m.slice(-(CHAT_MAX-200));mine.pending=true;
  UNSENT.set(msg.id,{by:me,at:Date.now()});dlToken();
  chatRef().set({json:"[]",...up,m:full?mine.m:firebase.firestore.FieldValue.arrayUnion(msg)},{merge:true}).catch(chatFail).finally(()=>UNSENT.delete(msg.id));
  dlWait()}
function dlToken(){if(authUser&&authUser.getIdToken)authUser.getIdToken().then(t=>{dlTok=t}).catch(()=>{})}
const dlLeft=()=>((CHAT[me]||{}).m||[]).filter(x=>!x.e&&(UNSENT.get(x.id)||{}).by===me);
const isStuck=x=>{const u=UNSENT.get(x.id);return !!u&&!u.ok&&Date.now()-u.at>=STUCK_MS};
function dlWait(){clearTimeout(dlT);if(UNSENT.size)dlT=setTimeout(dlTick,STUCK_MS)}
function dlTick(){
  const left=dlLeft().filter(isStuck);
  if(left.length&&document.visibilityState==="visible"){dlToken();chatPaint();dlWeb(left);
    if(left.some(x=>!UNSENT.get(x.id).kick)){left.forEach(x=>{UNSENT.get(x.id).kick=1});liveCheck(true)}}
  dlWait()}
/* Firestore's web address takes the same change as chatPush. keepalive lets it finish after the app is hidden. */
const dlVal=v=>typeof v==="string"?{stringValue:v}:typeof v==="number"?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,dlVal(x)]))}};
function dlWeb(list){
  list=list.filter(x=>!UNSENT.get(x.id).ok);if(!list.length||!dlTok||navigator.onLine===false)return;
  const root=`projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`;
  const body={writes:[{update:{name:`${root}/people/${me}/parts/chat`,fields:{json:{stringValue:"[]"}}},updateMask:{fieldPaths:["json"]},
    updateTransforms:[{fieldPath:"m",appendMissingElements:{values:list.map(dlVal)}},...list.map(x=>({fieldPath:"lr.`"+x.id+"`",setToServerValue:"REQUEST_TIME"}))]}]};
  fetch(`https://firestore.googleapis.com/v1/${root}:commit`,{method:"POST",keepalive:true,headers:{Authorization:"Bearer "+dlTok,"Content-Type":"application/json"},body:JSON.stringify(body)})
    .then(r=>{if(!r.ok)return;list.forEach(x=>{const u=UNSENT.get(x.id);if(u)u.ok=1});chatPaint();pushTell("chat")}).catch(()=>{})}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&me&&UNSENT.size)dlWeb(dlLeft())});
