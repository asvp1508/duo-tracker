/* ---------- presence: is your duo on the app right now? ----------
   Stored as people/<uid>.seen {on,tab,at} in your own profile doc, so the existing rules cover it.
   Writes only while you're active: one every ~45s, plus one when you switch tabs or leave. Nothing while away.
   "Active" means the app is on screen AND you touched, clicked, typed, scrolled or moved the mouse in it in the
   last 2 minutes. Just bringing it on screen (opening a laptop with the tab in front) counts for 1 minute only,
   and a running study timer no longer keeps you "online" by itself.
   seen.ago = how many ms before this write you last actually used the app (0 while you're using it). The server's
   `at` is when the write landed, which can be later than the real moment (the "gone idle" write lands up to 2 min
   after your last touch), so readers show at - ago. A duration, not a clock time, on purpose: PR 52 sent seen.lt
   as a clock time, and a device whose clock was off showed "Last seen 42 min ago" right after texting (Dec 14).
   lt is deleted on every write (merge keeps old map fields otherwise) and ignored when read. Sending a chat
   message counts as use and writes presence right away.
   Reflect is never named as a tab. Instead seen.act="reflect" says you're on it right now, so your duo sees
   "Reflecting right now". Only that flag goes out: no text, no mood, no length, no day. The entries themselves
   stay in people/<uid>/private, which only you can read. */
const PRES={},HB=45e3,STALE=100e3,IDLE=2*6e4,PEEK_ON=3e4;let presAt=0,presSent="",presT=null,lastAct=Date.now(),useAt=Date.now(),skew=0;const skewL=[],skewSeen=new Set();
function presTab(){if(focusOn)return "Study focus";return tab==="reflect"?"":(TABS.find(t=>t[0]===tab)||[])[1]||""}
const presAct=()=>!focusOn&&tab==="reflect"&&!peek&&rlOpen?"reflect":"";
/* Dec 20 "false online" fixes: the window must also have focus (a browser left visible on a second screen or
   behind another app's window isn't use); a mouse "move" only counts if the pointer really moved, because Chrome
   fires pointer events at a still mouse when the page under it changes (moving themes, re-renders); automatic chat
   lines (missed call) don't count as use; a screen merely coming on counts 30s, not 1 min; and Online goes stale
   after 100s, not 150s, when a phone sleeps before it can say it left.
   Online writes now start their tab with ON_MARK (an invisible character). Versions before PR 52 still open in an
   old tab count "on screen" as online forever and kept showing Online; they never send the mark, so their "on" is
   read as "Last seen" instead. tab is overwritten by every version, so the mark can't be left behind by a merge. */
const ON_MARK="\u200b";
function presActive(){return document.visibilityState==="visible"&&document.hasFocus()&&Date.now()-lastAct<IDLE}
function presWrite(force){
  if(!db||!me)return;const on=presActive(),t=on?presTab():"",act=on?presAct():"",sig=on+"|"+t+"|"+act;
  if(!on&&presSent.startsWith("false"))return;
  if(!force&&sig===presSent&&Date.now()-presAt<HB-3e3)return;
  presAt=Date.now();presSent=sig;
  if(!plnPresence({on,tab:on?ON_MARK+t:AGO_MARK,act,ago:presAgo(on)}))return;
  db.doc("people/"+me).set({seen:{on,tab:on?ON_MARK+t:AGO_MARK,act,ago:presAgo(on),lt:firebase.firestore.FieldValue.delete(),at:firebase.firestore.FieldValue.serverTimestamp()}},{merge:true}).then(liveOk,()=>{});
}
