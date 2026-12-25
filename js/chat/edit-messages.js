/* ---------- editing sent messages ----------
   Your own messages get ✎. Editing rewrites that one message in your chat doc ({x, e: edited time}); it shows "edited". */
function chatEditBar(){const m=ui.chatEdit;return m?`<div class="rbar ebar"><span class="grow"><b>Editing your message</b><span class="s">${esc(clip(m.x0,120))}</span></span><button type="button" data-act="chatEditX" aria-label="Cancel edit">✕</button></div>`:""}
function chatEditSave(text){const m=ui.chatEdit,mine=CHAT[me];if(!m||!mine)return false;text=String(text).trim().slice(0,1000);ui.chatEdit=null;
  const i=mine.m.findIndex(x=>x.id===m.id);if(i<0||!text||text===mine.m[i].x){chatPaint();return true}
  mine.m=mine.m.map(x=>x.id===m.id?{...x,x:text,e:Date.now()}:x);chatRef().set({m:mine.m},{merge:true}).then(()=>toast("Message edited")).catch(chatFail);lpGo(mine.m[i]);chatPaint();return true}
