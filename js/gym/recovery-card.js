/* ---------- muscle recovery: what shows on the Gym tab ---------- */
/* the Recovery card: the body in colour, then who's resting, almost there and ready */
function recoveryCard(R){const by=s=>Object.keys(RC_M).filter(m=>R[m].state===s).sort((a,b)=>R[b].left-R[a].left);
  const row=m=>`<li><b>${RC_M[m]}</b><span class="mute">${esc(rcWhy(R[m]))}. Ready ${rcReady(R[m])}.</span></li>`;
  const grp=(s,sub)=>{const L=by(s);return L.length?`<div class="rcg"><h3><i class="rcdot ${s}"></i>${RC_L[s]} <small class="mute">${sub}</small></h3>${s==="green"?`<p>${L.length===Object.keys(RC_M).length?"Everything":L.map(m=>RC_M[m]).join(", ")}</p>`:`<ul>${L.map(row).join("")}</ul>`}</div>`:""};
  return `<section class="card wide rccard"><h2>Recovery</h2><div class="rcbox"><div class="rcfigs">${rcFigure(RC_FRONT,R,"Front")}${rcFigure(RC_REAR,R,"Back")}</div>
   <div class="rclist">${grp("green","train these today")}${grp("yellow","go light, or wait a day")}${grp("red","still recovering")}
   <details><summary>How this works</summary><p class="mute">Up to 3 sets needs a day, 4 to 9 sets needs two, and 10 or more needs three. Helper muscles count half, so bench also tires triceps. Runs and sports count too. It's an estimate, so if something still hurts, rest it.</p></details></div></div></section>`}
/* the colour dot on each body part button, with the word for screen readers */
function rcDot(p,R){const m=rcPart(p,R);return m?`<i class="rcdot ${R[m].state}"></i><span class="rcsr"> ${RC_L[R[m].state]}: </span>`:""}
/* under the buttons once you pick a body part that isn't ready */
function rcHint(p,R){const L=(p==="Full body"?[]:RC_PART[p]||[]).filter(m=>R[m].left);if(!L.length)return "";
  return `<div class="rchint ${R[rcPart(p,R)].state}">${L.map(m=>`<p><i class="rcdot ${R[m].state}"></i><b>${RC_M[m]}</b> ${esc(rcWhy(R[m]))}. Ready ${rcReady(R[m])}.</p>`).join("")}</div>`}
/* what the coach gets, so "Plan my workout" skips tired muscles */
const rcCoach=()=>{const R=recovery(S);return Object.fromEntries(Object.keys(RC_M).map(m=>[RC_M[m],R[m].left?`${R[m].state}, ready in ${R[m].left}d`:"green"]))};
