/* ---------- reactions ----------
   One emoji per person per message. They sit in the chat doc of whoever reacted (rx), so each is one small write. */
const REACTS=["❤️","😂","👍","😮","😢","🔥"];
const REACTS_ALL="❤️ 🧡 💛 💚 💙 💜 🖤 🤍 😂 🤣 😭 😍 🥰 😘 😊 😅 😎 🥳 🤩 🤔 🙄 😬 😳 🥺 😤 😡 🤯 😱 😴 🫡 🫠 💀 👍 👎 👏 🙏 💪 🙌 👀 🤝 🔥 ✨ 💯 🎉 ✅ ❌ ❓ ‼️".split(" ");
const rxOf=(c,id)=>{const e=c&&c.rx&&c.rx[id];return typeof e==="string"&&e.length<=16?e:""};
const myReact=id=>rxOf(CHAT[me],id);
function react(id,em){
  const mine=CHAT[me],x=chatAll().find(m=>m.id===id);if(!x||x.s||x.pend||!db||!mine)return;
  const del=firebase.firestore.FieldValue.delete(),off=myReact(id)===em,up={[id]:off?del:em};mine.rx={...mine.rx};
  if(off)delete mine.rx[id];else mine.rx[id]=em;
  /* messages that are long gone don't need their reactions */
  const keys=Object.keys(mine.rx);if(keys.length>900){const here=new Set(chatAll().map(m=>m.id));keys.filter(k=>!here.has(k)).slice(0,300).forEach(k=>{up[k]=del;delete mine.rx[k]})}
  chatRef().set({json:"[]",rx:up},{merge:true}).catch(()=>toast("Couldn't save that reaction. Check your connection."));chatPaint()}
function reactHTML(x){
  const by={};for(const c in CHAT){const f=chatFrom(c),e=rxOf(CHAT[c],x.id);if(e&&(f===me||buddies[f]))(by[e]=by[e]||[]).push(f)}
  const L=Object.entries(by);if(!L.length)return "";
  return `<span class="rxs">${L.map(([e,w])=>`<button type="button" class="${w.includes(me)?"on":""}" data-act="chatReact" data-id="${esc(x.id)}|${esc(e)}" title="${esc(w.map(chatWhoIs).join(" & "))}" aria-label="${esc(e+" from "+w.map(chatWhoIs).join(" and "))}">${esc(e)}${w.length>1?`<small>${w.length}</small>`:""}</button>`).join("")}</span>`}
/* a quiet note when my duo reacts to something I sent and I'm on another tab */
function reactNews(id,old){
  if(!old||!old.rx||!chatReady||chatOff()||myLock()||!rlOpen||!buddyIds().includes(id)||(tab==="chat"&&document.visibilityState==="visible"))return;
  const now=CHAT[id].rx,k=Object.keys(now).find(k=>now[k]!==old.rx[k]&&rxOf(CHAT[id],k)&&(CHAT[me]||{m:[]}).m.some(x=>x.id===k));if(!k)return;
  toast(firstName(id)+" reacted "+rxOf(CHAT[id],k)+" to “"+clip(msgTxt(CHAT[me].m.find(x=>x.id===k)),40)+"”")}
function reactMore(id){const b=document.querySelector("#cMenu .cmbox");if(!b)return;const my=myReact(id);
  b.innerHTML=`<div class="cmall">${REACTS_ALL.map(e=>`<button type="button" class="${my===e?"on":""}" data-act="chatReact" data-id="${esc(id)}|${e}" aria-label="React ${e}">${e}</button>`).join("")}</div>`;popPlace()}
