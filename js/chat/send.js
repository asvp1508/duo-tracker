/* ---------- sending a chat message ----------
   o: u Important · r reply · pic photo · v voice note · s system line · sk sticker · g GIF · fx text effect · at send later */
function chatMsg(text,o){const m={id:uid()+uid().slice(0,4),t:Date.now(),x:text},{pic,v,r,sk,g}=o;
  if(pic)m.i={w:pic.w,h:pic.h,...(pic.g?{g:1}:{})};
  if(o.u)m.u=1;
  if(v&&v.id)m.v={id:String(v.id).slice(0,40),d:Math.round(+v.d||0)};
  if(o.s)m.s=1;
  if(r&&r.id)m.r={id:String(r.id).slice(0,40),f:String(r.from||"").slice(0,128),x:String(r.x||"").slice(0,140)};
  if(sk)m.sk=sk;
  if(g)m.g=g;
  if(o.fx)m.fx=o.fx;
  return m}
function chatSend(text,o={}){
  const pic=o.pic;text=String(text).trim().slice(0,1000);if(!text&&!o.v&&!o.g&&!pic)return false;
  if(!db||!me||!chatReady){toast("Chat is still connecting, try again in a second");return false}
  if(!o.s||(navigator.userActivation&&navigator.userActivation.isActive))presUse();
  const msg=chatMsg(text,o),mine=CHAT[me]||(CHAT[me]={m:[],read:0});
  if(o.at)return laterAdd({...msg,t:o.at});
  if(pic)return picSend(msg,pic);
  if(mine.server&&mine.m.length>=CHAT_MAX){mine.m=mine.m.concat(msg).slice(-(CHAT_MAX-200));chatRef().set({json:"[]",m:mine.m},{merge:true}).catch(chatFail)}
  else{mine.m=mine.m.concat(msg);chatRef().set({json:"[]",m:firebase.firestore.FieldValue.arrayUnion(msg)},{merge:true}).catch(chatFail)}
  mine.pending=true;chatPaint(true);if(msg.fx)fxPlay(msg);if(!o.s)lpGo(msg);return true;
}
function chatFail(e){toast(e&&e.code==="permission-denied"?"Couldn't send: this account isn't allowed to write":"Couldn't send that message. Check your connection.")}
