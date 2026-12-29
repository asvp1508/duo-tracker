/* ---------- a second line for texts ----------
   Firestore's free plan allows 50,000 reads a day, and each text costs a few. When they ran out on Dec 28, nobody could receive anything until
   3 AM. So every text also goes through Firebase's Realtime Database, which has its own free allowance and doesn't count reads:
     duo/texts/<uid>/<message id>  the message as it is in the chat doc, or {id,t,gone:1} once unsent
     duo/read/<uid>                newest text that person has seen       duo/who/<uid>  their name
   Firestore stays the real record (years of chat, reactions, pins). This holds the last few days. The two are mixed by message id, so it
   doesn't matter which one arrives first, or whether one of them is down. Everyone writes only their own branch (rules in the console). */
const RT={ref:null,texts:{},read:{},who:{},on:false,sent:{},ok:new Set(),healed:new Set()},RT_KEEP=4*864e5,RT_BACK=2*864e5;
const rtMe=k=>RT.ref.child(k+"/"+me);
function rtStop(){try{if(RT.ref){["texts","read","who","live","type"].forEach(k=>RT.ref.child(k).off());RT.ref.root.child(".info/serverTimeOffset").off()}}catch(e){}Object.assign(RT,{ref:null,texts:{},read:{},who:{},on:false,sent:{},ok:new Set(),healed:new Set()})}
async function rtStart(){
  rtStop();const u=me;if(!FIREBASE_CONFIG.databaseURL)return;
  if(!firebase.database)await new Promise(ok=>{const s=document.createElement("script");s.src="https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js";s.onload=s.onerror=ok;document.head.append(s)});
  if(me!==u||!firebase.database||RT.ref)return;
  RT.ref=firebase.database().ref("duo");
  const got={},ks=["texts","read","who"];
  ks.forEach(k=>RT.ref.child(k).on("value",s=>{if(me!==u||!RT.ref)return;got[k]=s.val()||{};if(ks.every(n=>n in got)){const first=!RT.on;rtTake(got);if(first)plnStart()}},()=>{RT.on=false;RT.ref=null}))}
const rtMap=o=>o&&typeof o==="object"?o:{};
const rtMsg=x=>!!x&&typeof x.id==="string"&&+x.t>0&&(x.gone||typeof x.x==="string");
function rtTake(v){
  const first=!RT.on;RT.on=true;RT.who=rtMap(v.who);RT.read=rtMap(v.read);RT.texts={};
  for(const [u,L] of Object.entries(rtMap(v.texts)))RT.texts[u]=Object.fromEntries(Object.values(rtMap(L)).filter(rtMsg).map(x=>[x.id,x]));
  if(first){const nm=S.nick||authUser?.displayName||"";if(nm&&RT.who[me]!==nm)rtMe("who").set(nm).catch(()=>{});
    for(const x of Object.values(RT.texts[me]||{}))if(Date.now()-x.t>RT_KEEP)rtMe("texts").child(x.id).remove().catch(()=>{})}
  chatReady=true;
  for(const u of new Set([me,...Object.keys(RT.texts),...Object.keys(RT.read)])){
    if(u!==me&&!buddies[u]&&!movedTo[u]&&!pplReady){buddies[u]=fix(blank());names[u]=names[u]||String(RT.who[u]||"")} /* Firestore hasn't told us who's here yet */
    const old=CHAT[u];if(!old)chatTake(u,null);else{const was={...old};if(rtMix(u)&&u!==me)chatNews(u,was)}}
  rtSync();chatPaint();if(first&&tab==="chat"&&!peek&&!document.getElementById("chatLog"))render()}
/* put what came this way into a person's chat. Answers whether anything changed. */
function rtMix(u){
  const c=CHAT[u],L=Object.values(RT.texts[u]||{});if(!c)return false;let ch=false;
  if(+RT.read[u]>(c.read||0)){c.read=+RT.read[u];ch=true}
  if(!L.length)return ch;const by=new Map(c.m.map(x=>[x.id,x]));
  for(const x of L){const m=by.get(x.id);
    if(x.gone||(c.ux&&c.ux.has(x.id))||x.t<=(c.uns||0)){if(m){by.delete(x.id);ch=true}}
    else if(!m||(+x.e||0)>(+m.e||0)){by.set(x.id,x);ch=true}}
  if(ch)c.m=[...by.values()].sort((p,q)=>p.t-q.t);return ch}
/* my side: everything recent in my chat that isn't on this line yet goes out, so texts from before it was up get through too */
function rtSync(){
  const c=CHAT[me];if(!RT.on||!RT.ref||!c||!me)return;const have=RT.texts[me]||{},box=rtMe("texts");
  const put=(id,x,v)=>{if(RT.sent[id]===v)return;RT.sent[id]=v;box.child(id).set(x).then(()=>{if(x.gone)return;RT.ok.add(id);const w=UNSENT.get(id);if(w)w.ok=1;chatPaint()}).catch(()=>{delete RT.sent[id]})};
  for(const x of c.m)if(Date.now()-x.t<RT_BACK){const h=have[x.id];if(!h||(!h.gone&&(+x.e||0)>(+h.e||0)))put(x.id,JSON.parse(JSON.stringify(x)),+x.e||1)}
  for(const h of Object.values(have))if(!h.gone&&((c.ux&&c.ux.has(h.id))||h.t<=(c.uns||0)))put(h.id,{id:h.id,t:h.t,gone:1},"gone");
  if((c.read||0)>(+RT.read[me]||0)&&RT.sent.read!==c.read){RT.sent.read=c.read;rtMe("read").set(c.read).catch(()=>{})}}
/* a text of mine that only made it out this way is added to the real record once Firestore answers */
function rtHeal(doc,had){
  if(!doc||!doc.metadata||doc.metadata.fromCache||doc.metadata.hasPendingWrites||!db)return;const c=CHAT[me];
  const L=Object.values(RT.texts[me]||{}).filter(x=>!x.gone&&!had.has(x.id)&&!RT.healed.has(x.id)&&!(c.ux&&c.ux.has(x.id))&&x.t>(c.uns||0)&&Date.now()-x.t>12e4&&Date.now()-x.t<RT_BACK);
  if(!L.length)return;L.forEach(x=>RT.healed.add(x.id));chatRef().set({json:"[]",m:firebase.firestore.FieldValue.arrayUnion(...L)},{merge:true}).catch(()=>{})}
{const was=chatTake;chatTake=function(id,doc){was(id,doc);const had=id===me?new Set(CHAT[me].m.map(x=>x.id)):null;rtMix(id);if(had){rtHeal(doc,had);rtSync()}}}
{const was=chatPush;chatPush=function(msg){was(msg);rtSync()}}
{const was=chatMarkRead;chatMarkRead=function(){was.apply(this,arguments);rtSync()}}
{const was=chatEditSave;chatEditSave=function(t){const r=was(t);rtSync();return r}}
{const was=unsend;unsend=function(id){was(id);rtSync()}}
{const was=chatClear;chatClear=function(a){was(a);rtSync()}}
{const was=chatWipe;chatWipe=function(){was();if(RT.ref&&me)rtMe("texts").remove().catch(()=>{})}}
