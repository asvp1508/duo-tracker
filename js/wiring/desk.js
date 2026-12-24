/* ---------- wiring: desk mode (Dec 24) ----------
   Runs after the typing guard, so its render wrapper is the outermost one: while the desk is up, a redraw only updates the desk. */
{const _r=render;render=function(){
  if(deskOn){if(!me||me!==DK.who||denied||(!rlOpen&&(rlHid||document.hidden)))return closeDesk();deskPaint();return}
  _r.apply(this,arguments);
  if(DK.back&&me&&rlOpen){DK.back=false;setTimeout(openDesk,0)}}}
/* starting or resuming from the desk stays on the desk; the focus screen gets a button that switches to it */
{const _o=openFocus;openFocus=function(){if(deskOn){deskPaint();return}_o();
  const x=document.querySelector("#focus .ftop .fx");if(x){const w=document.createElement("div");w.className="fdesk";x.before(w);w.innerHTML=`<button class="fx" data-act="desk" aria-label="Desk mode">${icon("desk")}</button>`;w.append(x)}}}
/* once the app has locked itself, only water works without the passcode */
const deskOk=fn=>(...a)=>{DK.busy=Date.now();if(deskOn&&!rlOpen){closeDesk(true);return}fn(...a);DK.busy=Date.now();if(deskOn)deskPaint()};
Object.assign(ACT,{
  desk:()=>openDesk(),deskExit:()=>closeDesk(),deskTurn:()=>deskTurn(),
  deskWater:()=>{const g=dkEl(".dkglass");ACT.water();if(g&&!reduce)g.animate([{transform:"scale(1)"},{transform:"scale(1.04)"},{transform:"scale(1)"}],{duration:260})},
  deskDone:deskOk((id,b)=>{burst(b);if(b.dataset.k==="ev"){change(()=>{const e=find("events",id);if(e)e.done=true},"Done")}else change(()=>{const t=find("todos",id);if(t){t.done=true;t.doneOn=today();t.doneAt=Date.now()}},"Done")}),
  deskStart:deskOk(()=>deskStart()),
});
for(const k of ["focusPause","focusStop","nextRound"]){const was=ACT[k];ACT[k]=(...a)=>deskOn?deskOk(was)(...a):was(...a)}
document.addEventListener("pointerdown",()=>{DK.touch=Date.now();if(deskOn)document.getElementById("desk").classList.remove("night")},{passive:true,capture:true});
/* on a laptop: M opens it, Esc leaves, and no other shortcut runs underneath */
KEYS.push(["m","Desk mode",()=>openDesk()]);
addEventListener("keydown",e=>{if(!deskOn||document.querySelector(".sheet,.notebar"))return;if(e.key==="Escape")closeDesk();if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&e.key!=="w"&&e.key!==" ")e.stopImmediatePropagation()},true);
/* Study tab: how to find it. The clock button in the header works from every tab. */
{const _st=V.study;V.study=()=>_st()+(peek?"":`<section class="card wide row deskrow">${icon("desk")}<span class="grow"><b>Desk mode</b><br><span class="mute">Prop your phone up while you study: a clock with your next task, timer and water.</span></span><button class="go" data-act="desk">Open</button></section>`)}
{const b=document.createElement("button");b.className="bell";b.id="deskBtn";b.dataset.act="desk";b.title="Desk mode (M)";b.setAttribute("aria-label","Desk mode");b.innerHTML=icon("desk");document.getElementById("srchBtn").before(b)}
