/* ---------- clear chat ----------
   Each person can only write their own docs, so nobody can delete the other person's messages. Clearing writes clr (a time)
   into MY chat doc: every message at or before it is hidden for me, on all my devices. My duo's chat is untouched.
   "Unsend mine" also deletes the messages + photos I sent (they vanish for my duo too), records uns (the time), and posts a
   small system line so my duo knows why they went. A reply that quotes an unsent message shows "Unsent message" instead of the old snippet. */
function chatClear(unsend){
  if(!db||!me||!chatReady)return toast("Chat is still connecting, try again in a second");
  const mine=CHAT[me]||(CHAT[me]={m:[],read:0}),now=Date.now();let read=mine.read||0;
  for(const id in CHAT)if(id!==me)CHAT[id].m.forEach(x=>{if(+x.t>read&&+x.t<=now)read=+x.t});
  const up={json:"[]",clr:now,read};
  if(unsend){mine.m.forEach(x=>{if(x.v)vnRef(me,x.v.id).delete().catch(()=>{});if(x.i)picRef(me,x.id).delete().catch(()=>{})});const sys={id:uid()+uid().slice(0,4),t:now+1,x:"cleared the chat and unsent their messages",s:1};up.m=[sys];up.q=[];up.uns=now;mine.m=[sys];mine.q=[];mine.uns=now}
  mine.clr=now;mine.read=read;mine.pending=true;ui.reply=null;ui.chatMore=false;
  chatRef().set(up,{merge:true}).then(()=>toast(unsend?"Chat cleared and your messages unsent":"Chat cleared for you")).catch(e=>toast(e&&e.code==="permission-denied"?"Couldn't clear: this account isn't allowed to write":"Couldn't clear the chat. Check your connection."));
  render();
}
function chatClearSheet(){
  if(document.getElementById("clearSheet"))return;const w=chatWho(),nm=esc(w),mineN=(CHAT[me]||{m:[]}).m.filter(x=>!x.s).length,picN=(CHAT[me]||{m:[]}).m.filter(x=>x.i).length;
  const el=document.createElement("div");el.className="sheet";el.id="clearSheet";
  el.innerHTML=`<form autocomplete="off"><h2>Clear chat?</h2><p class="mute" style="margin:0 0 6px">You can't undo this.</p>
  <label class="opt"><input type="radio" name="k" value="me" checked><span><b>Clear for me</b><br><span class="mute" style="font-size:13px">Hides every message so far on all your devices. ${nm} still sees the whole chat on their side. Your starred texts stay in your list.</span></span></label>
  <label class="opt"><input type="radio" name="k" value="all"${mineN?"":" disabled"}><span><b>Clear for me + unsend my messages</b><br><span class="mute" style="font-size:13px">${mineN?`Also deletes the ${mineN} message${mineN===1?"":"s"}${picN?` (${picN} photo${picN===1?"":"s"})`:""} you sent, so they disappear for ${nm} too. ${nm}'s own messages stay on their side (only they can delete those). ${nm} sees a note that you cleared it.`:"You haven't sent anything to unsend."}</span></span></label>
  <div class="row" style="justify-content:flex-end;margin-top:14px"><button type="button" data-x>Cancel</button><button class="go danger">Clear chat</button></div></form>`;
  document.body.appendChild(el);const f=el.querySelector("form"),close=()=>{el.remove();removeEventListener("keydown",esc1)},esc1=e=>{if(e.key==="Escape")close()};addEventListener("keydown",esc1);
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest("[data-x]"))close()});
  f.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();const k=(f.querySelector('input[name="k"]:checked')||{}).value;close();chatClear(k==="all")});
  setTimeout(()=>{const b=f.querySelector("[data-x]");if(b)b.focus()},30)}
function chatWipe(){if(db&&me){(CHAT[me]||{m:[]}).m.forEach(x=>{if(x.i)picRef(me,x.id).delete().catch(()=>{})});chatRef().set({json:"[]",m:[],read:(CHAT[me]||{}).read||0}).catch(()=>{})}}
