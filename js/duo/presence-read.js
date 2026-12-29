/* seen.ago only counts when this same write set it. Writes merge into the seen map, so a device still running an
   older version (a phone or school laptop tab left open for days) overwrites on/tab/at but leaves the last ago behind,
   and every "Last seen" after that came out too old and looked stuck (Dec 16). New versions mark their "away"
   writes with tab "@" (tab is unused while away); every version overwrites tab, so a stale ago is never trusted. */
const AGO_MARK="@";
const presAgo=on=>on?0:Math.max(0,Math.min(864e5,Date.now()-useAt));
// any real action you take (sending a message above all) counts as use right now
function presUse(){const was=Date.now()-lastAct>=IDLE||!presSent.startsWith("true");lastAct=useAt=Date.now();presWrite(was)}
function presSoon(){clearTimeout(presT);presT=setTimeout(()=>presWrite(),1500)}
/* typing: people/<uid>.typing {at} while your message box has text (refreshed every ~4s, removed on send/clear/leave).
   Never sent or shown while you have Chat hidden. Counts as typing for 7s after the last refresh. */
const TYP={},TYP_FRESH=7e3,TYP_EVERY=4e3;let typSent=0,typT=null;
function typingSend(on){if(!db||!me)return;if(on&&(chatOff()||!buddyIds().length))on=false;
  if(on){if(Date.now()-typSent<TYP_EVERY)return;typSent=Date.now();if(plnTyping(true))return;db.doc("people/"+me).set({typing:{at:firebase.firestore.FieldValue.serverTimestamp()}},{merge:true}).catch(()=>{})}
  else if(typSent){typSent=0;if(plnTyping(false))return;db.doc("people/"+me).set({typing:firebase.firestore.FieldValue.delete()},{merge:true}).catch(()=>{})}}
const typingNow=id=>!chatOff()&&!!TYP[id]&&Date.now()+skew-TYP[id]<TYP_FRESH;
function typingPaint(){const el=document.getElementById("chatTyping");if(el){const who=buddyIds().filter(typingNow);el.innerHTML=who.length?`<span class="tdots" aria-hidden="true"><i></i><i></i><i></i></span>${esc(who.map(firstName).join(" & "))} ${who.length>1?"are":"is"} sending love…`:"";el.classList.toggle("on",!!who.length)}
  clearTimeout(typT);const next=Math.min(...Object.values(TYP).map(at=>at-skew+TYP_FRESH-Date.now()).filter(v=>v>0));if(isFinite(next))typT=setTimeout(()=>{presPaint()},next+50)}
function presTake(doc){
  const d=doc.data({serverTimestamps:"estimate"})||{};
  if(doc.id!==me){const ty=d.typing;if(ty&&ty.at&&ty.at.toMillis)TYP[doc.id]=ty.at.toMillis();else if(!plnUp())delete TYP[doc.id]}
  const x=d.seen;if(!x||!x.at||!x.at.toMillis)return;
  const at=x.at.toMillis();
  // skew = server clock minus this device's clock, from the echo of my own write. A late echo only makes it look
  // bigger, so keep the smallest of the last few. No size limit: a phone clock can be off by much more than 30s.
  if(doc.id===me){if(!plnUp()&&!doc.metadata.hasPendingWrites&&presAt&&Date.now()-presAt<2e4&&!skewSeen.has(presAt)){skewSeen.add(presAt);skewL.push(at-presAt);if(skewL.length>5)skewL.shift();skew=Math.min(...skewL)}return}
  presSeen(doc.id,x,at);
}
/* one person's {on,tab,act,ago} and when it was sent, from Firestore or the second line (duo/live-line.js). The newest one counts. */
function presSeen(id,x,at,line=0){
  if(!(at>0)||(PRES[id]&&PRES[id].line!==line&&PRES[id].raw>at))return;const raw=at;
  // the real moment of use: the write's landing time minus how long before it you'd last used the app (seen.ago above)
  const ago=+x.ago;if(!x.on&&x.tab===AGO_MARK&&isFinite(ago)&&ago>0&&ago<864e5)at-=ago;
  /* Trust "on" from current versions (ON_MARK) and from Dec 14-20 versions (PR 59+ send ago:0 with every "on").
     Only versions from before PR 52 send neither, and those were the ones counting "on screen" as online. */
  const tb=String(x.tab||""),ok=!!x.on&&(tb.startsWith(ON_MARK)||x.ago===0);
  PRES[id]={raw,line,on:ok,tab:ok?tb.replace(ON_MARK,""):"",act:ok&&x.act==="reflect"?"reflect":"",at};
}
function presInfo(id){
  const x=PRES[id];if(!x)return null;const ago=Date.now()+skew-x.at;
  if(x.on&&ago<STALE)return x.act==="reflect"?{on:1,refl:1,txt:"Reflecting now"}:{on:1,txt:"Online now"+(x.tab?" · on "+x.tab:"")};
  const m=Math.max(1,Math.round(ago/6e4)),d=new Date(x.at-skew);
  const txt=m<60?m+" min ago":dk(d)===calToday()?"today at "+d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}):dk(d)===addDays(calToday(),-1)?"yesterday at "+d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}):niceDate(dk(d));
  return {on:0,txt:"Last seen "+txt};
}
function presPaint(){
  document.querySelectorAll("[data-pres]").forEach(el=>{const id=el.dataset.pres,ty=typingNow(id),p=presInfo(id);el.textContent=ty?"sending love…":p?p.txt:"";el.classList.toggle("on",ty||!!(p&&p.on));el.classList.toggle("refl",!ty&&!!(p&&p.refl))});typingPaint();
  document.querySelectorAll("[data-pdot]").forEach(el=>{const p=presInfo(el.dataset.pdot);el.className="pdot"+(p?p.on?" on":" off":"")+(p&&p.refl?" refl":"");el.title=p?p.txt:""});
  document.querySelectorAll("[data-refl]").forEach(el=>{const who=buddyIds().filter(id=>{const p=presInfo(id);return p&&p.refl});el.hidden=!who.length;el.textContent=who.length?"🪷 "+who.map(firstName).join(" & ")+(who.length>1?" are":" is")+" reflecting right now":""});
}
const pdot=id=>`<i class="pdot" data-pdot="${esc(id)}" aria-hidden="true"></i>`;
setInterval(()=>{presWrite();presPaint();if(me&&!peek){const lk=!!myLock();if(lk!==!!ui.wasLk){ui.wasLk=lk;chatBadge();impPop();if(tab==="chat")render()}}const ae=document.activeElement;const cuL=cuLevel();if(ui.cuLv===undefined)ui.cuLv=cuL;if(me&&!peek&&!loading&&(today()!==ui.dayAt||cuL!==ui.cuLv)&&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))&&!document.getElementById("focus")){ui.cuLv=cuL;render()}},15e3);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){useAt=Date.now();lastAct=Math.max(lastAct,useAt-IDLE+PEEK_ON)}presWrite();chatMarkRead()});
document.addEventListener("focusout",e=>{if(e.target.id==="chatIn")typingSend(false)});
addEventListener("pagehide",()=>{if(db&&me){presSent="false|";db.doc("people/"+me).set({seen:{on:false,tab:AGO_MARK,act:"",ago:presAgo(false),lt:firebase.firestore.FieldValue.delete(),at:firebase.firestore.FieldValue.serverTimestamp()},...(typSent?{typing:firebase.firestore.FieldValue.delete()}:{})},{merge:true}).catch(()=>{})}});
let ptrX=null,ptrY=null;
["pointerdown","keydown","wheel","touchstart","pointermove"].forEach(ev=>addEventListener(ev,e=>{if(!e.isTrusted)return;const n=Date.now();
  if(ev==="pointermove"){const mv=ptrX!==null&&Math.abs(e.screenX-ptrX)+Math.abs(e.screenY-ptrY)>=4;ptrX=e.screenX;ptrY=e.screenY;if(!mv||!document.hasFocus()||n-lastAct<5e3)return}
  const was=n-lastAct>=IDLE;lastAct=useAt=n;if(was)presWrite()},{passive:true,capture:true}));
addEventListener("blur",()=>presWrite());
