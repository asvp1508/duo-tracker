/* ---------- wiring: chat extras (js/chat/) ---------- */
const chatBox=()=>document.getElementById("chatIn"),chatFocus=()=>{const i=chatBox();if(i)i.focus({preventScroll:true})};
const viaMenu=f=>id=>{popClose();f(id)};
Object.assign(ACT,{
  chatOpen:()=>chatOpen(),chatClose:()=>chatClose(),
  chatMenu:id=>chatMenu(id),chatPlus:(id,b)=>chatPlus(b),
  chatReact:v=>{const i=v.lastIndexOf("|");popClose();react(v.slice(0,i),v.slice(i+1))},chatReactMore:id=>reactMore(id),
  cmReply:viaMenu(id=>ACT.chatReply(id)),cmEdit:viaMenu(id=>ACT.chatEdit(id)),cmStar:viaMenu(star),
  cmPin:viaMenu(id=>{const x=chatAll().find(m=>m.id===id);if(x)pinSet(x)}),cmUnpin:viaMenu(()=>pinSet(null)),
  cmCopy:viaMenu(async id=>{const x=chatAll().find(m=>m.id===id);if(!x)return;try{await navigator.clipboard.writeText(x.x);toast("Copied")}catch(e){toast("Couldn't copy that")}}),
  /* no undo, so it asks once, on the same button */
  cmUnsend:(id,b)=>{if(b.dataset.sure){popClose();unsend(id);return}b.dataset.sure=1;b.innerHTML="<span>🗑</span>Tap again to unsend"},
  cpPhoto:viaMenu(()=>{const p=document.getElementById("chatPic");if(p)p.click()}),
  fxPick:viaMenu(k=>{ui.fx=ui.fx===k?"":k;chatRePaint();chatFocus()}),fxNone:()=>{ui.fx="";chatRePaint();chatFocus()},
  fxAgain:id=>{const x=chatAll().find(m=>m.id===id);if(x)fxPlay(x)},
  laterOpen:()=>laterOpen(),laterNone:()=>{ui.at=0;chatRePaint();chatFocus()},laterX:id=>laterDrop(id),laterNow:id=>laterDrop(id,true),
  laterSet:v=>{const t=+v||new Date((document.getElementById("laterAt")||{}).value).getTime();if(!(t>Date.now()+3e4))return toast("Pick a time that's still ahead");if(t>Date.now()+366*864e5)return toast("Pick a time within a year");
    ui.at=t;sheetClose();chatRePaint();chatFocus()},
  sheetX:()=>sheetClose(),chatPanel:k=>panelOpen(k),panelMore:()=>panelMore(),panelGo:id=>panelGo(id),
  ctxCopy:()=>ctxCopy(),ctxSave:()=>ctxSave(),ctxDay:d=>ctxDay(d),ctxAll:()=>ctxAll(),
  panelUnstar:id=>{star(id);const b=document.getElementById("cpBody");if(b)b.innerHTML=starredHTML()},
  lookSet:v=>lookSet(v),trayOpen:k=>{popClose();trayOpen(k)},stickerSend:id=>stickerSend(id),gifSend:i=>gifSend(i),gifSave:()=>gifSave(),
  chatFirst:()=>jumpFirst(),chatDown:()=>jumpDown()});
{const was=ACT.chatClear;ACT.chatClear=()=>{sheetClose();was()}}
/* effect and time go with the next text you send */
{const was=FORMS.chat;FORMS.chat=f=>{
  if(ui.at&&!ui.chatEdit){if(ui.pic)return toast("Only texts can be sent later. Take the photo off or the time.");if(ui.at<=Date.now()+5e3){ui.at=0;chatRePaint();return toast("That time already passed. Pick a new one.")}}
  was(f)}}
/* each redraw: a new visit to chat, and nothing of chat left up when it isn't on screen */
{const _r=render;render=function(){if(me!==ui.cxWho){ui.cxWho=me;ui.fx="";ui.at=0;ui.un=null}chatKeep();jumpVisit();_r.apply(this,arguments);sheetCheck()}}
