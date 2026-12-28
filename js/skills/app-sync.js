/* Listens to each learning app's progress and ticks its skill. The app only ever writes its own private doc; Duo reads it and adds the
   days to S.skills, as {id:"app-<k>", app:k}. The id is the same on every device, so two open Duos can't make it twice.
   Days are only added, never taken away, and nothing is saved when there's nothing new. */
let SA={key:"",d:{},can:{}};
const saBox=()=>{if(SA.key!==KEY)SA={key:KEY,d:lsGet(".apps",null)||{},can:{}};return SA};
/* what an app last told us, or null when it hasn't been used on this Google account */
function saInfo(k){const a=saApp(k),x=a&&saBox().d[k];if(!x)return null;try{const r=a.read(x);return r.at.length?r:null}catch(e){return null}}
const saSkill=k=>S.skills.find(s=>s.app===k);
function saApply(a){
  const r=saInfo(a.k);if(!r||loading)return false;
  let sk=saSkill(a.k);if(!sk&&saMap(S.skOff)[a.k])return false;
  const days=[...new Set(r.at.map(ms=>dayOf(ms)))].filter(d=>!sk||!sk.days[d]);if(!days.length)return false;
  if(!sk){sk={id:"app-"+a.k,name:a.n,app:a.k,ic:a.ic,days:{}};S.skills.push(sk)}
  days.forEach(d=>sk.days[d]=1);save();return true}
function saListen(){
  const uid0=me,offs=SK_APPS.map(a=>db.doc("people/"+me+"/private/"+a.doc).onSnapshot(s=>{
    if(me!==uid0||(!s.exists&&s.metadata&&s.metadata.fromCache))return;
    const x=s.exists?a.keep(saMap(s.data())):null,B=saBox();if(mEq(B.d[a.k]||null,x))return void(saApply(a)&&render());
    B.d[a.k]=x;lsSet(".apps",B.d);if(saApply(a)||["skills","today","me"].includes(tab))render()},
    e=>{if(e&&e.code!=="permission-denied")liveErr(e)}));
  return ()=>offs.forEach(f=>f())}
/* The money app has its own guest list. Only someone on it is told about the app: its shared folder opens for them alone. */
function saAllowed(a){const B=saBox();
  if(B.can[a.k]===undefined&&db&&me){B.can[a.k]=false;db.doc(a.k+"/"+me).get().then(()=>{B.can[a.k]=true;if(tab==="skills")render()}).catch(()=>{})}
  return !!B.can[a.k]}
