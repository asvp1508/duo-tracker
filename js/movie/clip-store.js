/* ---------- one second a day: where the clips live ----------
   Each clip is about 300 KB, kept twice: on this device (IndexedDB "duoSeconds", so playing never waits) and in your account,
   so losing the phone or clearing the browser loses nothing.
     people/<uid>/private/z-c-<date>   {b: the video's bytes, mt, t}: one per day, only fetched when a device plays it
     people/<uid>/private/z-i-<month>  one field per day {t, mt, w, h, n: size, th: tiny picture, gone}: what the wall needs
   private/ is owner-only, so no rules change. The names start with z- so that rfCol (js/reflect/reflect.js) can leave them
   out: anything listening to the whole private folder would otherwise download every clip.
   A day's film costs 2 writes, and a year about 110 MB of Firestore's free 1 GB. Newest t wins between devices. */
const SC={m:{},mem:{},url:{},busy:false,err:"",db:null};
const SC_MAX=950e3; /* a Firestore doc holds 1 MiB */
const scHas=d=>!!(SC.m[d]&&!SC.m[d].gone);
const scDays=(pre="")=>Object.keys(SC.m).filter(d=>d.startsWith(pre)&&scHas(d)).sort();
const scBytesOf=L=>L.reduce((a,d)=>a+(+SC.m[d].n||0),0);
const scPl=n=>n+" second"+(n===1?"":"s");
const scKey=(d,u=me)=>u+"/"+d;

/* ---- this device ---- */
const scDb=()=>SC.db||(SC.db=new Promise((ok,no)=>{const r=indexedDB.open("duoSeconds",1);
  r.onupgradeneeded=()=>{r.result.createObjectStore("meta");r.result.createObjectStore("clips")};
  r.onsuccess=()=>{r.result.onclose=()=>{SC.db=null};r.result.onversionchange=()=>{r.result.close();SC.db=null};ok(r.result)};r.onerror=()=>no(r.error)}).catch(e=>{SC.db=null;throw e}));
const scTx1=async(store,mode,fn)=>{const d=await scDb();return new Promise((ok,no)=>{const x=d.transaction(store,mode),q=fn(x.objectStore(store));
  x.oncomplete=()=>ok(q&&q.result);x.onerror=x.onabort=()=>no(x.error||new Error("idb"))})};
/* phones sometimes drop the database connection in the background, so one fresh try */
const scTx=(...a)=>scTx1(...a).catch(()=>{SC.db=null;return scTx1(...a)});
const scKeep=(d,m)=>scTx("meta","readwrite",s=>s.put(m,scKey(d))).catch(()=>{});
const scLocal=async d=>SC.mem[d]||await scTx("clips","readonly",s=>s.get(scKey(d))).catch(()=>null)||null;
const scDrop=d=>{delete SC.mem[d];return scTx("clips","readwrite",s=>s.delete(scKey(d))).catch(()=>{})};
async function scPutLocal(d,buf){try{await scTx("clips","readwrite",s=>s.put(buf,scKey(d)));delete SC.mem[d];return true}catch(e){SC.mem[d]=buf;return false}}

async function scLoad(){const u=me;Object.assign(SC,{m:{},mem:{},url:{},err:""});if(!u)return;
  try{const r=IDBKeyRange.bound(u+"/",u+"/~"),[K,L]=await Promise.all([scTx("meta","readonly",s=>s.getAllKeys(r)),scTx("meta","readonly",s=>s.getAll(r))]);
    if(me!==u)return;K.forEach((k,i)=>{const d=k.split("/")[1];if(!SC.m[d]||L[i].t>SC.m[d].t)SC.m[d]=L[i]});scPaint();scPush()}catch(e){}}

/* ---- your account ---- */
const scCol=()=>db.collection("people/"+me+"/private");
const scIsDay=d=>/^\d{4}-\d\d-\d\d$/.test(d);
function scTake(d,x){const cur=SC.m[d];if(!scIsDay(d)||!x||!(+x.t>0)||(cur&&cur.t>=x.t))return false;
  const th=/^data:image\/jpeg;base64,[\w+/=]*$/.test(x.th||"")?x.th:"";
  SC.m[d]={t:+x.t,mt:String(x.mt||""),w:+x.w||0,h:+x.h||0,n:+x.n||0,th,gone:x.gone?1:0,up:1};scKeep(d,SC.m[d]);scDrop(d);return true}
function scListen(){const id=firebase.firestore.FieldPath.documentId();
  return scCol().where(id,">=","z-i-").where(id,"<","z-i.").onSnapshot(ps=>{if(ps.metadata&&ps.metadata.hasPendingWrites)return;
    let ch=false;ps.docs.forEach(p=>Object.entries(p.data()||{}).forEach(([d,x])=>{if(scTake(d,x))ch=true}));if(ch)scPaint();scPush()},e=>liveErr(e))}
/* sends whatever only this device has */
async function scPush(){
  if(SC.busy||!db||!me||navigator.onLine===false)return;SC.busy=true;const u=me,col=scCol();let sent=false;
  try{for(const d of Object.keys(SC.m).filter(k=>!SC.m[k].up)){
      const m=SC.m[d],buf=m.gone?null:await scLocal(d);if(me!==u)return;if(!m.gone&&!buf)continue;
      const ref=col.doc("z-c-"+d);await liveWait(m.gone?ref.delete():ref.set({b:firebase.firestore.Blob.fromUint8Array(new Uint8Array(buf)),mt:m.mt,t:m.t}),9e4);
      await liveWait(col.doc("z-i-"+d.slice(0,7)).set({[d]:{t:m.t,mt:m.mt,w:m.w,h:m.h,n:m.n,th:m.th,gone:m.gone?1:0}},{merge:true}),9e4);
      if(me!==u)return;if(SC.m[d]===m){m.up=1;await scKeep(d,m);sent=true}}
    if(SC.err)sent=true;SC.err=""}
  catch(e){sent=!SC.err;SC.err=e&&e.code||"failed"}
  finally{SC.busy=false;if(sent&&me===u)scPaint()}}
/* the clip's bytes, from this device or else your account; null if they can't be had right now */
async function scGet(d){const x=await scLocal(d);if(x)return x;if(!db||!me)return null;const u=me;
  try{const s=await liveWait(scCol().doc("z-c-"+d).get(),3e4),b=s.exists&&s.data().b;if(!b||me!==u)return null;
    const buf=b.toUint8Array().slice().buffer;await scPutLocal(d,buf);return buf}catch(e){return null}}

/* ---- changes ---- */
async function scSave(d,c){const buf=await c.blob.arrayBuffer();await scPutLocal(d,buf);
  const m=SC.m[d]={t:Date.now(),mt:c.blob.type,w:c.w,h:c.h,n:buf.byteLength,th:c.th,gone:0,up:0};await scKeep(d,m);
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}scPush()}
async function scRemove(d){const m=SC.m[d]={t:Date.now(),mt:"",w:0,h:0,n:0,th:"",gone:1,up:0};await scDrop(d);await scKeep(d,m);scPush()}
/* the little picture, as a link the page can reuse on every redraw */
function scThumb(d){const m=SC.m[d];if(!m||!m.th)return "";const k=SC.url[d];if(k&&k.t===m.t)return k.u;
  if(k)URL.revokeObjectURL(k.u);const u=URL.createObjectURL(dataBlob(m.th));SC.url[d]={t:m.t,u};return u}
function scPaint(){if(me&&rlOpen&&!peek&&(tab==="movie"||tab==="today"))render()}
