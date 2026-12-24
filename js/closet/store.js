/* ---------- digital closet: saving, sized for Firebase's free plan ----------
   Private: only the owner can read people/<uid>/private. Two kinds of document there:
   zz-closet     what each piece is. Fields "i_<id>" (a piece), "w_<day>" (what you wore) and "f_<pieces>" (a saved outfit),
                 each with t, the time it changed. Newest t wins, and writes merge, so two devices don't overwrite each other.
   zz-pics-<n>   the pictures, many to a document (about 20), one field per piece. So a whole closet is a handful of reads, not
                 one per piece, and a new piece is 2 writes.
   They're read only when the Closet is opened (never at app start: rfCol in reflect.js leaves out names from "z-" on), and pictures this
   device already has come from its own cache, so a normal visit is 1 read. A piece's picture is about 40 KB. */
const CL_MAX=150,CL_PACK=8e5,CL_FRESH=10*6e4;
let CL={u:"",e:{},dirty:{},at:0,busy:false,off:false},clT=null;
const clDoc=n=>db.collection("people/"+me+"/private").doc("zz-"+n);
const clKeep=()=>lsSet(".closet",{e:CL.e,dirty:CL.dirty});
function clLoad(){if(CL.u===me)return;clearTimeout(clT);const L=lsGet(".closet",null)||{};CL={u:me,e:L.e||{},dirty:L.dirty||{},at:0,busy:false,off:false};clPicsForget()}
const clAll=p=>Object.keys(CL.e).filter(k=>k.startsWith(p)&&!CL.e[k].del).map(k=>({...CL.e[k],id:k.slice(p.length)}));
const clItems=()=>clAll("i_"),clItem=id=>CL.e["i_"+id]&&!CL.e["i_"+id].del?{...CL.e["i_"+id],id}:null;
const clWore=d=>{const w=CL.e["w_"+d];return w&&!w.del?(w.ids||[]).filter(clItem):[]};

function clSet(k,v){CL.e[k]={...v,t:Math.max(Date.now(),(CL.e[k]?+CL.e[k].t||0:0)+1)};delete CL.e[k].id;CL.dirty[k]=1;clKeep();clFlush()}
const clEdit=(id,o)=>{const x=clItem(id);if(x)clSet("i_"+id,{...x,...o})};
async function clFlush(){const C=CL,ks=Object.keys(C.dirty);if(!db||!me||C.u!==me||C.busy||!ks.length)return;C.busy=true;clearTimeout(clT);
  const up=Object.fromEntries(ks.map(k=>[k,C.e[k]]));
  try{await liveWait(clDoc("closet").set(up,{merge:true}),2e4);ks.forEach(k=>{if(C.e[k]===up[k])delete C.dirty[k]});C.off=false}catch(e){C.off=true}
  C.busy=false;if(C!==CL||C.u!==me)return;clKeep();if(Object.keys(C.dirty).length)clT=setTimeout(clFlush,C.off?3e4:300)}

/* opening the tab: what's on this device shows at once, then one read checks for changes from your other devices */
async function clPull(){clLoad();const C=CL;if(!db||!me||Date.now()-C.at<CL_FRESH)return;C.at=Date.now();
  try{const s=await liveWait(clDoc("closet").get(),2e4);if(C!==CL||C.u!==me)return;const d=s.exists?s.data():{};
    for(const k in d)if(/^[iwf]_/.test(k)&&d[k]&&(+d[k].t||0)>(C.e[k]?+C.e[k].t||0:0)){C.e[k]=d[k];delete C.dirty[k]}
    clKeep()}catch(e){C.at=0}
  clFlush();await clPicsLoad();clShow()}

/* a new piece: the picture first, and the piece only once that's safely in your account */
async function clAdd(x,pic){if(!db)throw "You're offline. Try again once you're back online.";if(clItems().length>=CL_MAX)throw `Your closet holds ${CL_MAX} pieces. Remove one you don't wear any more first.`;
  const id=uid()+uid().slice(0,4),size={};clItems().forEach(i=>{size[i.p]=(size[i.p]||0)+(+i.s||0)});let p=0;while((size[p]||0)+pic.length>CL_PACK)p++;
  const C=CL,put=n=>liveWait(clDoc("pics-"+n).set({[id]:pic},{merge:true}),3e4);
  try{await put(p)}catch(e){if(e&&e.code==="timeout")throw "That took too long to save. Check your connection and try again.";
    try{p=Math.max(p,...Object.keys(size).map(Number),0)+1;await put(p)}catch(e){throw "Couldn't save that one. Check your connection and try again."}}
  if(C!==CL||C.u!==me)return;clPicsPut(id,pic);clSet("i_"+id,{...x,p,s:pic.length,at:Date.now()});return id}
function clDrop(id){const x=clItem(id);if(!x)return;clSet("i_"+id,{del:1});clPicsDrop(id);
  if(db)clDoc("pics-"+x.p).set({[id]:firebase.firestore.FieldValue.delete()},{merge:true}).catch(()=>{})}
/* "Erase everything" */
async function clWipe(){clLoad();const C=CL;if(!db)return;
  try{const s=await clDoc("closet").get(),all={...(s.exists?s.data():{}),...C.e},n=new Set(Object.values(all).map(x=>x&&x.p).filter(p=>p>=0));n.forEach(p=>clDoc("pics-"+p).delete().catch(()=>{}));await clDoc("closet").delete()}catch(e){}
  if(C===CL){CL.u="";try{localStorage.removeItem(KEY+".closet")}catch(e){}clLoad()}}
