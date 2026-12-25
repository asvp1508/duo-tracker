/* ---------- the Call button: one tap starts a video call in Duo that works like Google Meet (js/calls/) ----------
   The real Google Meet is only offered when a call in Duo couldn't connect. */
const MEET_RE=/^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/;
const meetLink=b=>[S.meet,buddies[b]&&buddies[b].meet].find(x=>MEET_RE.test(x||""))||"";
const callBtn=(b,big)=>`<button class="callb${big?" go":""}" data-act="callApp" data-id="${esc(b)}" aria-label="Video call ${esc(firstName(b))}">${vcIcon("cam")} Call</button>`;
