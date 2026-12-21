const oldKey=(a,b)=>[a,b].sort().join("|");
// two accounts in my duo and one has gone quiet: probably the same person on a new Gmail
function oldGuess(){
  const ids=buddyIds();if(ids.length<2)return null;const no=S.notOld||[],at=id=>(PRES[id]&&PRES[id].at)||0;
  const by=ids.slice().sort((a,b)=>at(b)-at(a)),fresh=by[0],old=by[by.length-1];
  if(no.includes(oldKey(old,fresh))||Date.now()-at(old)<6*36e5)return null;
  return {old,fresh};
}
function oldBanner(){
  const g=oldGuess();if(!g)return "";const o=esc(firstName(g.old)),f=esc(firstName(g.fresh)),p=presInfo(g.old);
  return `<div class="card wide oldban"><b>Is ${o} ${f}'s old Google account?</b><p class="mute" style="margin:4px 0 10px">${o} was ${p?esc(p.txt.replace(/^Last seen /,"last on ")):"last on a while ago"}. If ${f} moved to a new Gmail, hide the old one: its messages show as ${f}'s, and Call, "Last seen" and the chat box go to ${f}.</p><div class="row"><button class="go" data-act="oldLink" data-id="${esc(g.old+"|"+g.fresh)}">Yes, hide ${o}</button><button data-act="oldNo" data-id="${esc(oldKey(g.old,g.fresh))}">No, two different people</button></div></div>`;
}
async function oldLink(w,to){
  if(!db||!me)return toast("Get online first");const n=firstName(w);
  try{await db.doc("people/"+me).set({olds:{[w]:to}},{merge:true})}catch(e){return toast("Couldn't save that. Check your connection.")}
  moveLink(w,to);oldChat(w);toast("Hid "+n+". You just see "+firstName(to)+" now.");render();
}
async function oldUnlink(w){
  if(!db||!me)return toast("Get online first");
  try{await db.doc("people/"+me).set({olds:{[w]:firebase.firestore.FieldValue.delete()}},{merge:true})}catch(e){return toast("Couldn't save that. Check your connection.")}
  location.reload();
}
// read an old account's chat once, so its history stays in the conversation
function oldChat(w){if(!db||w===me||(CHAT[w]&&CHAT[w].old))return;db.doc("people/"+w+"/parts/chat").get().then(d=>{chatTake(w,d);CHAT[w].old=1;chatPaint()}).catch(()=>{})}
function oldCard(){
  const hid=Object.keys(movedTo).filter(w=>w!==me&&movedTo[w]!==me),ids=buddyIds();if(ids.length<2&&!hid.length)return "";
  return `<section class="card"><h2>Old accounts</h2><p class="mute" style="margin-top:-6px">If someone moved to a new Gmail and you still see their old account, hide it here. Its messages then show under their new account.</p><ul class="list">${ids.length>1?ids.map(a=>`<li><span class="grow"><b>${esc(nameOf(a))}</b>${mails[a]?` <span class="mute">${esc(mails[a])}</span>`:""}</span>${ids.filter(b=>b!==a).map(b=>`<button data-act="oldLink" data-id="${esc(a+"|"+b)}">Old account of ${esc(firstName(b))}</button>`).join("")}</li>`).join(""):""}${hid.map(w=>`<li><span class="grow mute">An old account, now shown as <b>${esc(nameOf(movedTo[w]))}</b></span><button data-act="oldUnlink" data-id="${esc(w)}">Show it again</button></li>`).join("")}</ul></section>`;
}
