/* Settings card: turn alerts on for this device, pick which ones, and send a test. The one-time setup is in push-steps.js. */
let pushSee=false; // the setup steps or the choices stay folded until you tap, so the phone section stays short
const PUSH_KINDS=[["chat","Texts"],["call","Calls and missed calls"],["due","Due dates: 7 AM for today, 5 PM for tomorrow"]];
function pushPicks(){const s=pushSet(),row=(k,on,label)=>`<label class="row" style="gap:10px;margin:8px 0"><input type="checkbox" data-act="pushPick" data-id="${k}"${on?" checked":""} style="width:20px;height:20px;accent-color:var(--red)"><span class="grow">${label}</span></label>`;
  return PUSH_KINDS.map(([k,n])=>row(k,s[k]!==false,n)).join("")+row("show",!!s.show,"Show the words of a text (off means just who it's from)")}
function pushCard(){const p=pushOn(),ready=pushKey()&&pushUrl(),dev=esc(pushDev());
  const body=!ready?`<p>Texts, calls and due dates can ring your phone even when Duo is closed. It takes one setup, best done on a laptop.</p>${pushSee||pushAt?pushSteps():`<button class="go" data-act="pushMore">Start setup</button>`}`
    :p?`<p>✅ <b>On for this ${dev}.</b> It rings even when Duo is closed.</p>${pushSee?pushPicks():""}<div class="row"><button data-act="pushMore" aria-expanded="${pushSee}">${pushSee?"Hide choices":"Choose alerts"}</button><button class="go" data-act="pushTest">Send a test</button><button data-act="pushOff">Turn off on this ${dev}</button></div>`
    :pushIOS()&&!pushStandalone()?`<p>On iPhone this only works from the Home Screen app: open this site in Safari, tap Share → <b>Add to Home Screen</b>, open Duo from the icon, then come back here.</p>`
    :`<p>Get texts, calls and due dates on this ${dev} even when Duo is closed.</p><button class="go" data-act="pushOnB">Turn on for this ${dev}</button>`;
  return `<section class="card wide"><h2>Notifications when the app is closed</h2>${body}
   <p class="mute" style="font-size:13px;margin:10px 0 0">Turn it on once on each phone and laptop. While your chat is locked for studying, only Important texts ring.</p></section>`}
