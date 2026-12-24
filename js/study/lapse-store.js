/* ---------- study timelapse: storage ----------
   Pictures and finished clips live in this browser's own database (IndexedDB "duoLapse") and are never sent to Firebase,
   so they don't count toward its limits and nobody else can see them. Every row keeps the account it belongs to (u).
   jobs   = a session being filmed {id,u,at,name,color,w,h}
   frames = its pictures {s: job id, ms: study clock, b: jpeg}
   clips  = finished videos {id,u,at,name,color,ms,sec,poster,b: mp4} */
let lpDbP=null;
function lpDb(){return lpDbP||(lpDbP=new Promise((ok,no)=>{const r=indexedDB.open("duoLapse",1);
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore("jobs",{keyPath:"id"});d.createObjectStore("frames",{autoIncrement:true}).createIndex("s","s");d.createObjectStore("clips",{keyPath:"id"})};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>{lpDbP=null;no(r.error)}}))}
/* runs fn on one store and answers with its result once everything is safely written */
async function lpRun(store,mode,fn){const d=await lpDb();return new Promise((ok,no)=>{const t=d.transaction(store,mode),r=fn(t.objectStore(store));
  t.oncomplete=()=>ok(r&&"result" in r?r.result:undefined);t.onabort=t.onerror=()=>no(t.error||new Error("storage"))})}
const lpPut=(store,v)=>lpRun(store,"readwrite",s=>s.put(v));
const lpDel=(store,...ids)=>lpRun(store,"readwrite",s=>{ids.forEach(id=>s.delete(id))});
const lpMine=async store=>(await lpRun(store,"readonly",s=>s.getAll())).filter(x=>x.u===me).sort((a,b)=>b.at-a.at);
const lpFrames=id=>lpRun("frames","readonly",s=>s.index("s").getAll(id));
/* a filmed session is finished with: its pictures go, so only the small clip takes up space */
async function lpDropJob(id){const keys=await lpRun("frames","readonly",s=>s.index("s").getAllKeys(id));await lpDel("frames",...keys);await lpDel("jobs",id)}
/* one tab films or builds at a time; answers with a "let go" function, or null when another tab is on it */
function lpHold(){if(!navigator.locks)return Promise.resolve(()=>{});
  return new Promise(ok=>navigator.locks.request("duoLapse",{ifAvailable:true},l=>{if(!l){ok(null);return}return new Promise(free=>ok(free))}))}
