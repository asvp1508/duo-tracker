/* ---------- listening to a person's parts, without the photos ----------
   Firestore charges one read for every document a listener loads, again each time the app opens after half an hour. Photos (ph-) and voice
   notes (vn-) sit in the same folder as the logs, so every opening paid for every photo of the last 30 days. They're fetched one by one when
   they're on screen (chat/photos.js, chat/voice-notes.js), so the listeners skip them: names below "ph-" (call, chat, core, food) and from
   "sets" up to "vn-" (sets, sleep, time).
   The two halves are handed on together. core says which version it is, so new core with old logs would look finished when it isn't. */
const partHalves=uid=>{const c=LIVE.fdb.collection("people/"+uid+"/parts"),id=firebase.firestore.FieldPath.documentId();return [c.where(id,"<","ph-"),c.where(id,">=","sets").where(id,"<","vn-")]};
/* names of the photos and voice notes, for the clean-up */
const partMedia=uid=>{const c=LIVE.fdb.collection("people/"+uid+"/parts"),id=firebase.firestore.FieldPath.documentId();return [c.where(id,">=","ph-").where(id,"<","ph."),c.where(id,">=","vn-").where(id,"<","vn.")]};
const partsGet=(uid,o)=>Promise.all(partHalves(uid).map(q=>q.get(o))).then(L=>L.flatMap(s=>s.docs));
/* cb gets {docs, docChanges()} like one snapshot would be. Answers a function that stops it. */
function partsWatch(uid,cb,bad){
  const now=[null,null];let ch=[],t=0,first=true,off=false;
  const out=()=>{t=0;if(off||!now[0]||!now[1]||now[0].metadata.fromCache!==now[1].metadata.fromCache||(!ch.length&&!first))return;
    const L=[...new Map(ch.map(x=>[x.doc.id,x])).values()];ch=[];first=false; /* the latest change of each */
    cb({docs:now[0].docs.concat(now[1].docs),docChanges:()=>L})};
  const stop=()=>{off=true;clearTimeout(t);offs.forEach(f=>f())},offs=partHalves(uid).map((q,i)=>q.onSnapshot({includeMetadataChanges:true},s=>{now[i]=s;ch.push(...s.docChanges());if(!t)t=setTimeout(out,15)},e=>{if(!off){stop();bad(e)}}));
  return stop}
