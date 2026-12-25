/* full-screen lock: nothing of yours is drawn behind it, and it sits above focus mode, popups and toasts */
function rlGate(){let g=document.getElementById("rlGate");
  if(!me||rlOpen){if(g){g.remove();document.body.classList.remove("rlocked")}return false}
  if(!g){g=document.createElement("div");g.id="rlGate";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");document.body.appendChild(g);document.body.classList.add("rlocked")}
  const h=rlView();if(g.dataset.h!==h){g.dataset.h=h;g.innerHTML=h;const i=g.querySelector("input:not([disabled])");if(i&&matchMedia("(hover:hover)").matches)i.focus()}
  document.getElementById("tabs").style.display="none";const m=document.getElementById("main");m.className="";m.innerHTML="";document.getElementById("timerPill").innerHTML="";const gp=document.getElementById("goalPins");if(gp)gp.innerHTML="";
  return true}
let denied=false;
function render(){
  if(me&&denied){document.getElementById("tabs").style.display="none";const m=document.getElementById("main");m.className="";m.innerHTML=`<section class="card" style="max-width:440px;margin:8vh auto;text-align:center"><h2>This Google account isn't in Duo Tracker</h2><p class="mute">${esc(authUser?.email||"")} doesn't have access. Sign in with a different Gmail.</p><button data-act="signout">Sign out</button></section>`;return}
  if(me)applyTheme(ui.themeDraft?"custom":themeNow(),ui.themeDraft);if(!peek)rollDay();if(me&&tab==="chat"&&chatOff()){tab="today";history.replaceState(null,"","#today")}
  if(me&&!rlOpen&&rlGate())return;
  if(me&&loading&&!db){document.getElementById("main").innerHTML=`<section class="card">Loading your data…</section>`;return}
  document.querySelector(".app").style.gridTemplateColumns=me?"":"1fr";if(!me){document.body.classList.remove("quest");document.getElementById("tabs").style.display="none";const m=document.getElementById("main");m.className="";m.innerHTML=gate();renderPill();return}
  if(rlGate())return;
  if(lastTab!==tab)ui.navMore=false;document.body.classList.toggle("quest",lookQuest());document.getElementById("tabs").classList.toggle("open",!!ui.navMore&&lookQuest());document.getElementById("tabs").style.display="";document.getElementById("tabs").innerHTML=lookQuest()?questNav():TABS.filter(([k])=>k!=="me"&&(k!=="chat"||!chatOff())).map(([k,n])=>`<button data-tab="${k}" class="${k===tab?"on":""}"${k===tab?' aria-current="page"':""}>${icon(k)}${n}${k==="chat"?'<b class="nbadge" id="chatBadge"></b>':""}</button>`).join("");
  const ae=document.activeElement,fk=ae&&ae.dataset&&ae.dataset.f&&ae.closest("[data-item]")?[ae.closest("[data-item]").dataset.item,ae.dataset.f,ae.selectionStart,ae.selectionEnd]:null;
  const m=document.getElementById("main"),entering=lastTab!==tab;lastTab=tab;if(peek&&(tab!=="duo"||!buddies[peek.id]))peek=null;
  const pk=!!peek;m.className=(["skills","goals","todo","today"].includes(pk?peek.tab:tab)?"":"two")+(entering?" enter":"")+(pk?" peeking":"");m.innerHTML=pk?peekView():catchUpBanner()+V[tab]();renderPill();{const gp=document.getElementById("goalPins");if(gp)gp.innerHTML=goalPinsHTML()}
  if(pk)m.querySelectorAll("button,input,select,textarea").forEach(el=>{if(!el.closest(".peekbar")&&!(PEEK_NAV.has(el.dataset.act)&&!el.hasAttribute("data-off")))el.disabled=true});
  if(pk)m.querySelectorAll(":scope>.card:not(.peekbar)").forEach(c=>{const h=c.querySelector("h2");if(h&&c.innerText.trim()===h.innerText.trim())c.style.display="none"});
  if(entering){[m,...m.querySelectorAll(".dash>.stack,.tiles,.cols,.shelf")].forEach(g=>[...g.children].forEach((k,i)=>k.style.setProperty("--i",Math.min(i,12))));try{countUp(m)}catch(e){}clearTimeout(render.t);render.t=setTimeout(()=>m.classList.remove("enter"),1600)}
  if(fk){const el=m.querySelector(`[data-item="${fk[0]}"] [data-f="${fk[1]}"]`);if(el){el.focus({preventScroll:true});try{if(fk[2]!=null)el.setSelectionRange(fk[2],fk[3])}catch(e){}}}
  presPaint();presSoon();chatBadge();bellPaint();notifPanel();if(tab==="chat"&&!pk)chatOpened();
  if(tab==="today"&&!pk){try{startHero()}catch(e){}try{startHeroK()}catch(e){}}
  if(popAt){const el=m.querySelector(`[data-act="${popAt.act}"][data-id="${CSS.escape(popAt.id||"")}"]`);if(el){el.classList.add("pop")}popAt=null}
  clearTimeout(render.bd);render.bd=setTimeout(()=>{try{bdCheck();bdHash()}catch(e){}},0);
}
function renderPill(){const t=S.timer||S.paused,b=S.brk;if(b&&!t){const left=b.dur-(Date.now()-b.start);document.getElementById("timerPill").innerHTML=`<div class="pill"><span>${left>0?"Break · <span class=\"num\">"+focusClock(left)+"</span> left":"Break's over"}</span><button data-act="nextRound">${left>0?"Skip break":"Round "+(b.round+1)}</button><button data-act="focusStop">Done</button></div>`;return}
  const pm=t&&t.cat==="Study"&&t.method&&t.method!=="free"?methodOf(t.method):null;document.getElementById("timerPill").innerHTML=t?`<div class="pill"><span><span class="pl">${S.paused?"Paused · ":""}${esc(timerLabel(S,t))} · </span><span class="num">${pm&&pm.brk?focusClock(Math.max(0,pm.focus*6e4-elapsed()))+" left":fmtClock(elapsed())}</span></span><button data-act="focus" aria-label="Full screen">Focus</button><button data-act="stop">Stop</button></div>`:""}
const tick=setInterval(()=>{try{phaseCheck()}catch(e){}focusTick();if(S.brk&&!S.timer)renderPill();if(!S.timer)return;renderPill();const ms=elapsed();document.querySelectorAll("[data-live]").forEach(el=>el.textContent=(el.dataset.live==="study"?"Stop ":"")+fmtClock(ms));liveTotals()},1000);
/* Totals (studied today, book hours, Time tab bars) include the running timer, so redraw them once a minute while it runs. Skipped while typing or with a form open. */
let liveMin=0;function liveTotals(){const n=Math.floor(Date.now()/6e4);if(n===liveMin)return;liveMin=n;if(peek||!["today","study","time"].includes(tab))return;const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;if(document.querySelector("#main details[open]"))return;render()}
