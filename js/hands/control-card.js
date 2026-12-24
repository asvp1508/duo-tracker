/* Control Duo: its card in Settings, with what each move does */
const HG_MOVES=[["👋","Swipe a flat hand","Next or previous tab, like turning a page"],["🤏","Pinch a panel","Pick it up and move it. Pull it toward you, or stretch it with both hands, to zoom"],["✋","Hold up an open palm","Pauses your study timer. Do it again to carry on"],["🌀","Turn your hand like a dial","Spins your year galaxy while it's open. Pinch and drag works too"]];
const hgCard=()=>`<section class="card wide hgcard"><h2>Control Duo</h2><p class="mute">Use the app with your hands in the air. Your laptop's camera watches them, and glowing dots show it can see you.</p>
<div class="hgmoves">${HG_MOVES.map(([e,t,d])=>`<div><span aria-hidden="true">${e}</span><b>${t}</b><small class="mute">${d}</small></div>`).join("")}</div>
<div class="row"><button class="${HG?"":"go"}" data-act="hgToggle" aria-pressed="${!!HG}">${HG?"Turn off":"Turn on"}</button><span class="mute hgkey">or press <kbd>H</kbd> anywhere</span></div>
<p class="mute hgnote">The video stays on this device and is never saved or sent. The camera switches off when you turn this off or leave the app. The first time downloads about 20 MB.</p></section>`;
