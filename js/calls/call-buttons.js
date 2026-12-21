/* ---------- calls: in-app voice (below), or hand off to the phone dialler or Google Meet ---------- */
const MEET_RE=/^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/;
const cleanPhone=v=>String(v||"").replace(/[^\d+]/g,"").replace(/(?!^)\+/g,"").slice(0,16);
const meetLink=b=>[S.meet,buddies[b]&&buddies[b].meet].find(x=>MEET_RE.test(x||""))||"";
const callBtn=(b,big)=>`<span class="callwrap"><button class="${big?"go":""}" data-act="callMenu" data-id="${esc(b)}" aria-haspopup="menu" aria-expanded="${ui.callOpen===b}">📞 Call</button>${ui.callOpen===b?callMenu(b):""}</span>`;
function callMenu(b){const ph=cleanPhone(buddies[b]&&buddies[b].phone),mt=meetLink(b),nm=esc(firstName(b));
  return `<div class="callmenu" role="menu">${vcOK()?`<button role="menuitem" data-act="callApp" data-id="${esc(b)}">🎧 Voice call in Duo<small>Rings ${nm} in the app (only while it's open on their side)</small></button>`:""}${ph.length>=7?`<a role="menuitem" href="tel:${esc(ph)}" data-act="callPhone" data-id="${esc(b)}">📱 Phone call<small>Opens your phone's dialler with ${nm}'s number</small></a>`:`<button role="menuitem" class="off" disabled>📱 Phone call<small>${nm} hasn't added a number yet (Settings → Calls)</small></button>`}
  <button role="menuitem" data-act="callMeet" data-id="${esc(b)}">🎥 Google Meet<small>${mt?`Opens your Meet room and texts ${nm} the link`:"Starts a new Meet. Save your room in Settings → Calls for one tap"}</small></button></div>`}
