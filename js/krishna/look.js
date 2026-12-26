/* ---------- Krishna: his face and the opening of his tab ----------
   Cut from each person's own art (js/study/krishna-art.js), same colours. */
const krSet=()=>KWHO[kwHash(String(authUser?.email||"").toLowerCase())]||"old";
const krFace=c=>`<img class="krface ${c||""}" src="img/krishna-face-${krSet()}.webp" alt="" width="720" height="720" decoding="async">`;
function krArt(){const K=kartSet(),k=K[K.length-2];return `<div class="krart kr-${krSet()}"><img src="${k.src}" width="${k.w}" height="${k.h}" alt="Krishna in the lotus" decoding="async"></div>`}
const krHello=()=>{const n=esc(S.nick||firstName(me));return `<p>I am here, ${n}.</p><p>Come, sit. What's on your mind?</p>`};
const krHead=has=>`<div class="row krhead">${krFace()}<div class="grow"><h2>Krishna</h2><small class="mute">From the Bhagavad Gita</small></div><button data-act="krTalk">${VO_MIC}<span>Talk</span></button>${has?`<button data-act="coNew">New chat</button>`:""}</div>`;
