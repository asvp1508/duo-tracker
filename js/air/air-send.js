/* ---------- draw in the air: sending ----------
   A drawing travels as a chat photo with its lines tucked in: people/<uid>/parts/ph-<message id> gets the picture (d) plus the lines (g),
   and the message says i:{w,h,g:1}. So the rules, the 30 day clean-up and app versions without this feature all just see a photo.
   That is two writes per drawing, once, when you hit Send. */
const airCanSend=()=>!!buddyIds().length&&!chatOff()&&!myLock();
function airSend(){
  const A=AIR;if(!A||A.view||!A.lines.length||!airCanSend())return;airEnd(A);
  const L=airFit(A.lines,A.yaw,A.pitch),d=airPicture(L,640);if(!d)return toast("Couldn't make the picture for that drawing. Try again.");
  if(!chatSend("",{pic:{d,w:640,h:640,u:URL.createObjectURL(dataBlob(d)),g:airPack(L)}}))return;
  A.lines=[];airClose();toast("✨ Sent to "+chatWho())}
function airSave(){
  const A=AIR;if(!A||!A.lines.length)return;const d=airPicture(airFit(A.lines,A.yaw,A.pitch),1600);if(!d)return;
  const a=document.createElement("a");a.href=d;a.download="light-drawing-"+today()+".jpg";a.click()}
