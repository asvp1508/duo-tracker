/* controls that only move around (days, months, sort, which exercise) stay usable in the read-only view */
const PEEK_NAV=new Set(["peekDay","peekGo","peekDate","foodDay","calMove","calSel","calSort","gymEx","spine","openBook","remMore","chatMore"]);
let peek=null;
function peekView(){
  const id=peek.id,B=buddies[id];if(!PEEK.some(x=>x[0]===peek.tab))peek.tab="day";
  const nm=esc(firstName(id)||"your duo"),real=S,keep=JSON.stringify(ui);let body;
  try{S=B;body=V[peek.tab]()}catch(e){body=`<section class="card wide"><p class="mute">Couldn't show this part of ${nm}'s tracker right now.</p></section>`}finally{S=real;Object.assign(ui,JSON.parse(keep))}
  return `<section class="card wide peekbar"><div class="row"><span class="av b">${initial(id)}${pdot(id)}</span><span class="grow"><b>You're looking at ${nm}'s tracker</b> <span class="pres" data-pres="${esc(id)}"></span><br><span class="mute">Read-only. Nothing here changes ${nm}'s data or yours. Reflections stay private.</span></span><button class="go" data-act="unpeek">Back to mine</button></div>
  <div class="row peektabs" role="tablist" aria-label="${nm}'s sections">${PEEK.map(([k,l])=>`<button role="tab" aria-selected="${k===peek.tab}" class="${k===peek.tab?"on":""}" data-act="peekTab" data-id="${k}">${icon(k)}${l}</button>`).join("")}</div></section>`+String(body).replace(/data-live=/g,"data-was-live=");
}
