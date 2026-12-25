/* ---------- the closed chat ----------
   The Chat tab opens on a list, like texting apps: one row for my duo and never a word of what was said, so the app can be
   shown to someone. Tapping the row opens the chat (ui.chatOpen); ← or the phone's back button closes it, and so does leaving
   the tab, locking or reloading the app. While it's closed nothing counts as read. */
const chatShut=()=>tab==="chat"&&!ui.chatOpen;
function chatListHTML(){
  const b=buddyIds();if(!b.length)return `<section class="card wide"><h2>Chat</h2><p class="mute">Once your duo signs in, you can text each other here.</p></section>`;
  return `<section class="card wide chat chatlist" data-item="chatlist"><h2>Chat</h2><div id="chatRow">${chatRowHTML()}</div><p class="mute">Your texts stay hidden until you open the chat.</p></section>`}
function chatRowHTML(){
  const b=buddyIds(),lk=myLock(),n=lk?0:chatUnread(),w=esc(chatWho());
  return `<button type="button" class="chatrow${n?" un":""}" data-act="chatOpen" aria-label="Open chat with ${w}${n?`, ${n} new`:""}">${b.map(id=>`<span class="av b">${initial(id)}${pdot(id)}</span>`).join("")}<span class="grow"><b>${w}</b><small>${lk?"🔒 Locked till you finish your goal":n?n===1?"1 new text":n+" new texts":`<span data-pres="${esc(b[0])}"></span>`}</small></span>${n?`<b class="crn">${n>99?"99+":n}</b>`:""}<i aria-hidden="true">›</i></button>`}
/* a text came in, or was read on another device */
function chatRowPaint(){const el=document.getElementById("chatRow");if(!el)return;const h=chatRowHTML();if(el.was===h)return;el.was=h;el.innerHTML=h;presPaint()}
function chatOpen(){if(ui.chatOpen)return;ui.chatOpen=true;history.pushState({duoChat:1},"","#chat");render()}
/* everything of the open chat that must stop with it; what I typed stays as a draft */
function chatLeave(){ui.chatOpen=false;ui.chatMore=false;if(ui.chatEdit)ui.chatEdit=null;typingSend(false);if(VNR)vnStop(false);if(vnPlay.au){vnPlay.au.pause();vnPlay.au=null;vnPlay.k=""}picClose()}
function chatClose(){if(!ui.chatOpen)return;chatLeave();render();if(history.state&&history.state.duoChat)history.back()}
addEventListener("popstate",()=>{if(ui.chatOpen&&tab==="chat"&&!(history.state&&history.state.duoChat)){chatLeave();render()}});
/* before each redraw: leaving the tab, the passcode screen or another account closes it */
function chatKeep(){if(ui.chatOpen&&(tab!=="chat"||!rlOpen||!me||peek))chatLeave()}
