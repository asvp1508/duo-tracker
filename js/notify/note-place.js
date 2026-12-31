/* ---------- where the "note waiting" bar goes: always the topmost thing (Dec 31) ----------
   On every tab it's above the page's own header, and stays there while you scroll and while you type in chat.
   Full-screen pages (study timer, desk clock, Talk with Duo and so on) cover the tabs, so while one is open the bar moves out
   on top of it and the page starts right under the bar, which keeps its own buttons free.
   Left alone: the passcode screen, calls, cameras, videos and the small pop-ups you open for a moment. */
const CN_OVER="#focus,#desk,#jarvis,#sunr,#wrap,#sand,#galaxy,#bookov";
function cnHome(){const top=document.querySelector(".app .top");if(top.previousElementSibling!==cnBar)top.before(cnBar)}
function cnPlace(){const on=!cnBar.hidden,over=on&&!!document.querySelector(CN_OVER),H=document.documentElement;
  if(over){if(cnBar.parentElement!==document.body)document.body.appendChild(cnBar)}else cnHome();
  document.body.classList.toggle("cn-over",over);
  const h=(on?cnBar.offsetHeight:0)+"px";if(H.style.getPropertyValue("--cnh")!==h){H.style.setProperty("--cnh",h);phFit();dispatchEvent(new Event("resize"))}}
/* a full-screen page opened or closed */
new MutationObserver(()=>{if(!cnBar.hidden)cnPlace()}).observe(document.body,{childList:true});
addEventListener("resize",()=>{if(!cnBar.hidden)cnPlace()});
/* Open: put away the full-screen page first, the way its own ✕ does (a running study timer keeps going) */
function cnLeave(){document.querySelectorAll(CN_OVER).forEach(el=>el.querySelector('[data-act="focusExit"],[data-act="deskExit"],[aria-label="Close"]')?.click())}
