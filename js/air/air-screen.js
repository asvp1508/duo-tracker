/* ---------- draw in the air: the screen ----------
   airOpen() is the drawing screen, airShow(message id) plays back a drawing someone sent. What you drew stays here if you close it
   without sending, until the app reloads. */
let airKept=[];
const airIc=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const AIR_IC={spin:airIc('<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v4.5h-4.5"/>'),undo:airIc('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),pen:airIc('<path d="M4 20c3-9 7-14 16-16-2 9-7 13-16 16z"/><path d="M4 20l7-7"/>'),cam:airIc('<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 10.5l6-3.5v10l-6-3.5z"/>'),save:airIc('<path d="M12 4v11M7.5 11L12 15.5 16.5 11M5 20h14"/>'),bin:airIc('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),x:airIc('<path d="M6 6l12 12M18 6L6 18"/>')};
const airBtn=(act,ic,label,more="")=>`<button type="button" data-act="${act}" aria-label="${label}" title="${label}"${more}>${ic}<span>${label}</span></button>`;
function airMake(view,lines,top,foot){
  airClose();const el=document.createElement("div");el.id="airDraw";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",view?"Light drawing":"Draw in the air");
  el.innerHTML=`<video id="airCam" playsinline muted hidden></video><canvas id="airCv"></canvas><div id="airDots" aria-hidden="true"></div><div class="airtop">${top}${airBtn("airClose",AIR_IC.x,"Close")}</div><p class="airtip" id="airTip" aria-live="polite"></p>${foot}`;
  document.body.appendChild(el);const cv=el.querySelector("canvas"),gl=airGL(cv);
  if(!gl){el.remove();toast("This browser can't draw 3D light. Try Chrome or Safari.");return null}
  const A=AIR={el,cv,gl,view,lines,now:null,c:0,spin:false,yaw:0,pitch:0,zoom:1,vx:0,vy:0,held:false,play:null,dirty:true,n:0,t0:performance.now(),back:document.activeElement};
  airSize(A);A.ro=new ResizeObserver(()=>airSize(A));A.ro.observe(cv);airTouch(A);airDraw(A);airLoop(A);el.querySelector("[data-act=airClose]").focus({preventScroll:true});return A}
function airOpen(){
  const A=airMake(false,airKept,`<b>Draw in the air</b><span class="grow"></span>`,
    `<div class="airbar"><div class="aircols" role="group" aria-label="Colour">${AIR_COLS.map(([n,c],i)=>`<button type="button" data-act="airCol" data-id="${i}" aria-label="${n}" title="${n}" style="--c:${c?`rgb(${c.map(v=>Math.round(v*255))})`:"conic-gradient(#ff4d6d,#ffd23f,#3dff8f,#38bdf8,#a855f7,#ff4d6d)"}"></button>`).join("")}</div>
     <div class="airtools">${airBtn("airSpin",AIR_IC.spin,"Spin")}${airBtn("airCam",AIR_IC.cam,"Use hand")}${airBtn("airUndo",AIR_IC.undo,"Undo")}${airBtn("airWipe",AIR_IC.bin,"Clear")}${airBtn("airSave",AIR_IC.save,"Save")}<button type="button" class="go" data-act="airSend">Send</button></div></div>`);
  if(A)airBar()}
function airShow(id){const p=PIC[id],L=p&&airUnpack(p.g);if(!L)return false;const x=chatAll().find(m=>m.id===id);
  const A=airMake(true,L,`<b>${x?esc(chatWhoIs(x.from))+" drew this":"Light drawing"}</b><span class="grow"></span>`,`<div class="airbar"><div class="airtools">${airBtn("airPlay",AIR_IC.spin,"Replay")}${airBtn("airSave",AIR_IC.save,"Save")}</div></div>`);
  if(A){A.play=0;airTip("Drag to spin it, pinch or scroll to zoom")}return true}
function airTip(t){const e=document.getElementById("airTip");if(e)e.textContent=t||""}
/* Keeps the buttons and the hint in step with the drawing. */
function airBar(){const A=AIR;if(!A||A.view)return;const q=s=>A.el.querySelector(`[data-act=${s}]`),none=!A.lines.length;
  A.el.querySelectorAll(".aircols button").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.id===A.c)));
  ["airUndo","airWipe","airSave"].forEach(k=>{q(k).disabled=none});q("airUndo").disabled=none&&!A.wiped;q("airSend").disabled=none;q("airSend").hidden=!airCanSend();
  const s=q("airSpin");s.setAttribute("aria-pressed",String(A.spin));
  if(A.cam){if(A.cam.tr)airCamTip(A)}else airTip(A.spin?"Drag to spin. Tap Spin again to draw.":none?"Drag to draw with light":A.lines.length<3?"Spin it, then keep drawing from the new side":"")}
function airClose(){const A=AIR;if(!A)return;airCamStop();airEnd(A);AIR=null;cancelAnimationFrame(A.raf);A.ro.disconnect();A.gl.end();A.el.remove();if(!A.view)airKept=A.lines;
  if(A.back&&A.back.isConnected)A.back.focus({preventScroll:true})}
