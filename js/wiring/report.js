/* ---------- wiring: PDF reports ---------- */
const rpCard=(kind,what)=>`<section class="card wide rpcard"><div class="grow"><h2>PDF report</h2><p class="mute">${what}</p></div><button data-act="report" data-id="${kind}">Make a PDF</button></section>`;
Object.assign(ACT,{report:k=>rpOpen(k)});
/* never on your duo's pages (peek): a report is only ever made from your own logs */
Object.entries({food:"Your meals, calories, macros and water for any dates you pick.",gym:"Your sets and workouts for any dates you pick.",sleep:"Your nights for any dates you pick.",study:"Your study sessions for any dates you pick.",
  time:"Where your time went for any dates you pick.",todo:"What you finished and what was due, for any dates you pick.",calendar:"What was due and what you finished, for any dates you pick.",skills:"Your practice days for any dates you pick.",
  money:"What you spent and got for any dates you pick.",dharma:"Your nightly check-ins for any dates you pick.",reflect:"Your entries for any dates you pick, to keep for yourself."})
  .forEach(([k,what])=>{const v=V[k];V[k]=()=>{const h=v();return peek?h:h+rpCard(k,what)}});
{const v=V.stats;V.stats=()=>{const h=v();return peek?h:rpCard("all","Food, workouts, sleep, study and more, day by day, for any dates you pick.")+h}}
{const v=V.settings;V.settings=()=>v()+rpCard("all","Everything you log, day by day, for any dates you pick.")}
