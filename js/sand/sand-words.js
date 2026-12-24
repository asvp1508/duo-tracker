/* Day in sand: the words around the hourglass. */
const sandClock=(D,ms)=>new Date(D.from+ms).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"});
const sandDot=k=>`<i class="hg-dot" style="background:${sandHex(k)}"></i>`;
const sandName=r=>r.k?(r.sub?"Studying "+r.sub:r.k):"Not tracked";
const sandHtml=()=>`<canvas aria-hidden="true"></canvas><button class="hg-x" data-hg="close" aria-label="Close">✕</button>
  <div class="hg-side"><p class="hg-when" id="hgWhen"></p><h2 id="hgLeft"></h2><p class="hg-sub" id="hgSub"></p><ul id="hgList"></ul><p class="hg-tip" id="hgTip" role="status"></p></div>
  <div class="hg-bar"><button data-hg="play" aria-label="Replay my day">Replay</button><input type="range" id="hgAt" min="0" max="1000" value="1000" aria-label="Go back through today"><button data-hg="now">Now</button></div>`;
/* D = the day, ms = how much of it to show (less than now while looking back). */
function sandSay(el,D,ms,live){
  const q=id=>el.querySelector("#"+id),set=(id,h)=>{const n=q(id);if(n.innerHTML!==h)n.innerHTML=h},run=D.runs.find(r=>ms<=r.b)||D.runs[D.runs.length-1];
  set("hgWhen",live?"Right now, "+sandClock(D,ms):"Back at "+sandClock(D,ms));
  set("hgLeft",fmtDur(D.span-ms)+" left");
  set("hgSub",(live&&run.run?`${sandDot(run.k)}${esc(sandName(run))} is falling now`:live?"until your day ends at "+sandClock(D,D.span):`${sandDot(run.k)}${esc(sandName(run))}`));
  /* every colour of the day keeps its place in the list; the ones that haven't fallen yet are faded */
  const T=Object.fromEntries(sandTotals(D,ms).map(t=>[t.k,t.ms]));set("hgList",sandTotals(D).map(({k})=>`<li${T[k]?"":' class="hg-off"'}>${sandDot(k)}<span>${esc(k||"Not tracked")}</span><b>${T[k]?fmtDur(T[k]):""}</b></li>`).join(""))}
const sandTipTxt=(D,r)=>r?`${sandDot(r.k)}<b>${esc(sandName(r))}</b> ${sandClock(D,r.a)} to ${r.run?"now":sandClock(D,r.b)}, ${fmtDur(r.b-r.a)}`:"";
