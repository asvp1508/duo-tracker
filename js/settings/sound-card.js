/* Settings: Sounds & alerts (all per device, kept in localStorage) */
function sndCard(){const N="Notification" in window,perm=N?Notification.permission:"",ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),inst=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  const box=(act,on,label,dis,id)=>`<label class="row" style="gap:10px;margin:8px 0"><input type="checkbox" data-act="${act}"${id?` data-id="${id}"`:""}${on?" checked":""}${dis?" disabled":""} style="width:20px;height:20px;accent-color:var(--red)"><span class="grow">${label}</span></label>`;
  const why=!N?(ios&&!inst?"On iPhone, pop-ups only work once the app is on your Home Screen: Share → Add to Home Screen, then open it from there and turn this on.":"This browser can't show pop-ups. Sounds still work."):perm==="denied"?"Pop-ups are blocked for this site. Allow them in the site settings (the icon left of the address bar, or Settings → Notifications on a phone), then turn this on again.":"";
  return `<section class="card"><h2>Sounds and alerts</h2><p class="mute" style="margin-top:-6px">Just for this device. Works while the app is open, even in a background tab. For when the app is closed, see Notifications when the app is closed.</p>
  ${box("sndT",sndOn("msg"),"Sound for new messages from "+esc(chatWho()),0,"msg")}
  ${box("sndT",sndOn("alert"),"Sound when your duo leaves a note, a focus round or break ends, check-ins and new Canvas items",0,"alert")}
  ${box("osNotify",osNotifyOn(),"Pop-up alerts on this device",!N)}
  ${osNotifyOn()?box("osChat",chatPop(),"Include new messages in pop-ups"):""}
  ${why?`<p class="mute" style="font-size:13px">${why}</p>`:""}
  <p class="mute" style="font-size:13px">Study lock still wins: while chat is locked only Important messages ring. When the app is on its passcode screen, pop-ups say who wrote but not what. Phone on silent? The sound follows your phone's volume and ringer.</p>
  <div class="row"><button data-act="sndTest" data-id="msg">Test message sound</button><button data-act="sndTest" data-id="alert">Test alert sound</button>${osNotifyOn()?`<button data-act="osTest">Test pop-up</button>`:""}</div></section>`}
