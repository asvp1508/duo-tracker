/* ---------- desk mode: keeping the screen on, full screen and turning ---------- */
IC.turn='<rect x="8" y="2.5" width="8" height="13" rx="2"/><path d="M4 13.5v3a4 4 0 0 0 4 4h11M16 17.5l3 3-3 3"/>';IC.desk='<circle cx="12" cy="11" r="7.5"/><path d="M12 6.8V11l2.8 1.8M7.5 20.5h9"/>';
function dkHint(t){const p=dkEl(".dkhint");if(!p)return;p.textContent=t;clearTimeout(DK.ht);DK.ht=setTimeout(()=>{p.textContent=""},9e3)}
/* The browser lets go of this whenever the app is hidden, so it's asked for again on the way back. */
async function deskAwake(){if(!deskOn||document.hidden||DK.wl)return;
  try{const w=await navigator.wakeLock.request("screen");if(!deskOn){w.release();return}DK.wl=w;w.addEventListener("release",()=>{if(DK.wl===w)DK.wl=null})}
  catch(e){if(!DK.told){DK.told=true;dkHint("Your screen may still turn off by itself here. Battery saver blocks this, or set a longer screen timeout.")}}}
/* iPhones have no full screen for web pages; there the Home Screen app is already close to it */
const dkFs=()=>document.documentElement.requestFullscreen&&document.fullscreenEnabled;
const dkCanTurn=()=>!!(dkFs()&&matchMedia("(pointer:coarse)").matches&&screen.orientation&&screen.orientation.lock);
async function deskFull(){if(document.fullscreenElement||!dkFs())return;try{await document.documentElement.requestFullscreen({navigationUI:"hide"})}catch(e){}}
async function deskTurn(){DK.busy=Date.now();await deskFull();const to=innerWidth>innerHeight?"portrait":"landscape";
  try{await screen.orientation.lock(to)}catch(e){dkHint("Turn on auto-rotate, then tip your phone sideways.")}}
/* Leaving full screen (the back swipe, Esc) leaves desk mode, unless a question box pushed it out of full screen */
document.addEventListener("fullscreenchange",()=>{if(deskOn&&!document.fullscreenElement&&!document.hidden&&Date.now()-DK.busy>1500)closeDesk()});
document.addEventListener("visibilitychange",()=>{if(deskOn&&!document.hidden)deskAwake()});
