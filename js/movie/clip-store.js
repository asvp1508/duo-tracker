/* ---------- one second a day: where the clips live ----------
   Each clip is about 300 KB, kept twice: on this device (IndexedDB "duoSeconds", so playing never waits) and in your account,
   so losing the phone or clearing the browser loses nothing.
     people/<uid>/private/z-c-<date>   {b: the video's bytes, mt, t}: one per day, only fetched when a device plays it
     people/<uid>/private/z-i-<month>  one field per day {t, mt, w, h, n: size, th: tiny picture, gone}: what the wall needs
   private/ is owner-only, so no rules change. The names start with z- so that rfCol (js/reflect/reflect.js) can leave them
   out: anything listening to the whole private folder would otherwise download every clip.
   A day's film costs 2 writes, and a year about 110 MB of Firestore's free 1 GB. Newest t wins between devices. */
const SEC={m:{},mem:{},url:{},busy:false,err:"",db:null};
const SEC_MAX=950e3; /* a Firestore doc holds 1 MiB */
const secHas=d=>!!(SEC.m[d]&&!SEC.m[d].gone);
const secDays=(pre="")=>Object.keys(SEC.m).filter(d=>d.startsWith(pre)&&secHas(d)).sort();
const secBytesOf=L=>L.reduce((a,d)=>a+(+SEC.m[d].n||0),0);
const secPl=n=>n+" second"+(n===1?"":"s");
const secKey=(d,u=me)=>u+"/"+d;

/* ---- this device ---- */
const secDb=()=>SEC.db||(SEC.db=new Promise((ok,no)=>{const r=indexedDB.open("duoSeconds",1);
  r.onupgradeneeded=()=>{r.result.createObjectStore("meta");r.result.createObjectStore("clips")};
  r.onsuccess=()=>{r.result.onclose=()=>{SEC.db=null};r.result.onversionchange=()=>{r.result.close();SEC.db=null};ok(r.result)};r.onerror=()=>no(r.error)}).catch(e=>{SEC.db=null;throw e}));
const secTx1=async(store,mode,fn)=>{const d=await secDb();return new Promise((ok,no)=>{const x=d.transaction(store,mode),q=fn(x.objectStore(store));
  x.oncomplete=()=>ok(q&&q.result);x.onerror=x.onabort=()=>no(x.error||new Error("idb"))})};
/* phones sometimes drop the database connection in the background, so one fresh try */
const secTx=(...a)=>secTx1(...a).catch(()=>{SEC.db=null;return secTx1(...a)});
const secKeep=(d,m)=>secTx("meta","readwrite",s=>s.put(m,secKey(d))).catch(()=>{});
const secLocal=async d=>SEC.mem[d]||await secTx("clips","readonly",s=>s.get(secKey(d))).catch(()=>null)||null;
const secDrop=d=>{delete SEC.mem[d];return secTx("clips","readwrite",s=>s.delete(secKey(d))).catch(()=>{})};
async function secPutLocal(d,buf){try{await secTx("clips","readwrite",s=>s.put(buf,secKey(d)));delete SEC.mem[d];return true}catch(e){SEC.mem[d]=buf;return false}}

async function secLoad(){const u=me;Object.assign(SEC,{m:{},mem:{},url:{},err:""});if(!u)return;
  try{const r=IDBKeyRange.bound(u+"/",u+"/~"),[K,L]=await Promise.all([secTx("meta","readonly",s=>s.getAllKeys(r)),secTx("meta","readonly",s=>s.getAll(r))]);
    if(me!==u)return;K.forEach((k,i)=>{const d=k.split("/")[1];if(!SEC.m[d]||L[i].t>SEC.m[d].t)SEC.m[d]=L[i]});secPaint();secPush()}catch(e){}}

/* ---- your account ---- */
const secCol=()=>db.collection("people/"+me+"/private");
const secIsDay=d=>/^\d{4}-\d\d-\d\d$/.test(d);
function secTake(d,x){const cur=SEC.m[d];if(!secIsDay(d)||!x||!(+x.t>0)||(cur&&cur.t>=x.t))return false;
  const th=/^data:image\/jpeg;base64,[\w+/=]*$/.test(x.th||"")?x.th:"";
  SEC.m[d]={t:+x.t,mt:String(x.mt||""),w:+x.w||0,h:+x.h||0,n:+x.n||0,th,gone:x.gone?1:0,up:1};secKeep(d,SEC.m[d]);secDrop(d);return true}
function secListen(){const id=firebase.firestore.FieldPath.documentId();
  return secCol().where(id,">=","z-i-").where(id,"<","z-i.").onSnapshot(ps=>{if(ps.metadata&&ps.metadata.hasPendingWrites)return;
    let ch=false;ps.docs.forEach(p=>Object.entries(p.data()||{}).forEach(([d,x])=>{if(secTake(d,x))ch=true}));if(ch)secPaint();secPush()},e=>liveErr(e))}
/* sends whatever only this device has */
async function secPush(){
  if(SEC.busy||!db||!me||navigator.onLine===false)return;SEC.busy=true;const u=me,col=secCol();let sent=false;
  try{for(const d of Object.keys(SEC.m).filter(k=>!SEC.m[k].up)){
      const m=SEC.m[d],buf=m.gone?null:await secLocal(d);if(me!==u)return;if(!m.gone&&!buf)continue;
      const ref=col.doc("z-c-"+d);await liveWait(m.gone?ref.delete():ref.set({b:firebase.firestore.Blob.fromUint8Array(new Uint8Array(buf)),mt:m.mt,t:m.t}),9e4);
      await liveWait(col.doc("z-i-"+d.slice(0,7)).set({[d]:{t:m.t,mt:m.mt,w:m.w,h:m.h,n:m.n,th:m.th,gone:m.gone?1:0}},{merge:true}),9e4);
      if(me!==u)return;if(SEC.m[d]===m){m.up=1;await secKeep(d,m);sent=true}}
    if(SEC.err)sent=true;SEC.err=""}
  catch(e){sent=!SEC.err;SEC.err=e&&e.code||"failed"}
  finally{SEC.busy=false;if(sent&&me===u)secPaint()}}
/* the clip's bytes, from this device or else your account; null if they can't be had right now */
async function secGet(d){const x=await secLocal(d);if(x)return x;if(!db||!me)return null;const u=me;
  try{const s=await liveWait(secCol().doc("z-c-"+d).get(),3e4),b=s.exists&&s.data().b;if(!b||me!==u)return null;
    const buf=b.toUint8Array().slice().buffer;await secPutLocal(d,buf);return buf}catch(e){return null}}

/* ---- changes ---- */
async function secSave(d,c){const buf=await c.blob.arrayBuffer();await secPutLocal(d,buf);
  const m=SEC.m[d]={t:Date.now(),mt:c.blob.type,w:c.w,h:c.h,n:buf.byteLength,th:c.th,gone:0,up:0};await secKeep(d,m);
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}secPush()}
async function secRemove(d){const m=SEC.m[d]={t:Date.now(),mt:"",w:0,h:0,n:0,th:"",gone:1,up:0};await secDrop(d);await secKeep(d,m);secPush()}
/* the little picture, as a link the page can reuse on every redraw */
function secThumb(d){const m=SEC.m[d];if(!m||!m.th)return "";const k=SEC.url[d];if(k&&k.t===m.t)return k.u;
  if(k)URL.revokeObjectURL(k.u);const u=URL.createObjectURL(dataBlob(m.th));SEC.url[d]={t:m.t,u};return u}
function secPaint(){if(me&&rlOpen&&!peek&&(tab==="movie"||tab==="today"))render()}
