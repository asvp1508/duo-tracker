/* ---------- wiring: See the math, a card on Study (Dec 24) ---------- */
ACT.m3Open=()=>m3Open();
{const _s=V.study;V.study=()=>_s()+`<section class="card wide m3card"><div class="grow"><h2>See the math</h2><p class="mute">Type any equation and it becomes a 3D shape you can spin, stretch and slice.</p><button class="go" data-act="m3Open">Open</button></div><img src="img/math3d.webp" alt="" width="220" height="150" loading="lazy"></section>`}
