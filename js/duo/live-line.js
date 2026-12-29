/* ---------- online and typing, on the second line ----------
   "I'm here" goes out every 45 seconds and "typing" every 4, and in Firestore each one costs a read on every open device. The Realtime
   Database (chat/second-line.js) doesn't count reads, so they go there:
     duo/live/<uid>  the same {on,tab,act,ago,at} as people/<uid>.seen      duo/type/<uid>  when they last typed
   Firestore still gets the moments that matter (coming, going, every 10 minutes) for a device where this line is down. Newest wins. */
const PLN={at:0,sig:"",ref:null},PLN_SLOW=10*6e4;
const plnUp=()=>RT.on&&!!RT.ref;
/* answers whether Firestore needs this one too */
function plnPresence(x){
  if(!plnUp())return true;rtMe("live").set({...x,at:firebase.database.ServerValue.TIMESTAMP}).catch(()=>{});
  const s=String(x.on);if(s===PLN.sig&&Date.now()-PLN.at<PLN_SLOW)return false;PLN.sig=s;PLN.at=Date.now();return true}
function plnTyping(on){if(!plnUp())return false;const r=rtMe("type");(on?r.set(firebase.database.ServerValue.TIMESTAMP):r.remove()).catch(()=>{});return true}
function plnStart(){
  PLN.at=0;PLN.sig="";const u=me,ref=RT.ref;
  ref.root.child(".info/serverTimeOffset").on("value",s=>{if(me===u)skew=+s.val()||0});
  ref.child("live").on("value",s=>{if(me!==u)return;for(const [id,x] of Object.entries(rtMap(s.val())))if(id!==me&&x)presSeen(id,x,+x.at,1);presPaint()});
  ref.child("type").on("value",s=>{if(me!==u)return;const T=rtMap(s.val());for(const id of new Set([...Object.keys(TYP),...Object.keys(T)]))if(id!==me){if(+T[id])TYP[id]=+T[id];else delete TYP[id]}typingPaint();presPaint()});
  presWrite(true)}
