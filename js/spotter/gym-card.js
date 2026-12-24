/* AI spotter: the card on the Gym tab. Pick a lift, start the camera. */
function spCard(){const n=SP_MOVES[ui.spot]?ui.spot:SP_MOVES[ui.gymEx]?ui.gymEx:"Squat",mv=SP_MOVES[n];
  const L=S.sets.filter(s=>s.ex===n&&s.ai).slice(-1)[0];
  return `<section class="card spcard wide"><div class="sp-intro"><div><h2>AI spotter</h2><p>Prop up your phone and lift. It counts your reps out loud and calls it when your form slips.</p></div><button class="go" data-act="spOpen" data-id="${esc(n)}">Start ${esc(n.toLowerCase())}</button></div>
   <div class="fchips" role="group" aria-label="Lift">${Object.entries(SP_MOVES).map(([k,m])=>`<button class="${k===n?"on":""}" data-act="spPick" data-id="${esc(k)}" aria-pressed="${k===n}">${esc(k)}</button>`).join("")}</div>
   <p class="mute">${SP_VIEW[mv.view]}${L?` Last time: ${+L.r} reps, ${+L.ai.ok} clean.`:""}</p>
   <p class="mute">The video stays on your device and is never saved. It can't see a rounded back or how heavy it feels, so for a max attempt get a real person.</p></section>`}
