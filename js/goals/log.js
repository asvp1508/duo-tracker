/* ---------- goals: logging by hand ---------- */
/* Older goals only had a total. The first log keeps that total as the base, so nothing is lost. */
function golStartLog(g){if(Array.isArray(g.log))return;g.log=[];if(!g.every&&g.mode!=="set")g.base=+g.cur||0}
const golManual=g=>!g.src&&g.kind!=="steps";
function golAdd(g,n,d){golStartLog(g);g.log.push({id:uid(),d:d||today(),n:golNum(n)});g.cur=golCur(g,S)}
/* make the total exactly n (Krishna, or "I'm at 7 books"): the difference is what gets logged */
function golPut(g,n){if(!golManual(g))return false;n=Math.max(0,+n||0);if(g.mode==="set")golAdd(g,n);else{const diff=golNum(n-golCur(g,S));if(diff)golAdd(g,diff)}return true}
/* changing how a goal is counted keeps its log: running totals become amounts, and the other way round */
function golSetMode(g,mode){if((g.mode||"")===(mode||""))return;golStartLog(g);
  const L=g.log.slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  if(mode==="set"){let r=+g.base||0;g.log=L.map(l=>({...l,n:r=golNum(r+ +l.n)}));if(!L.length)g.log.push({id:uid(),d:today(),n:r});g.mode="set"}
  else{let r=g.from!=null?+g.from:L.length?+L[0].n:+g.cur||0;g.base=r;g.log=L.map(l=>{const n=golNum(+l.n-r);r=+l.n;return {...l,n}}).filter(l=>l.n);delete g.mode;delete g.from}}
const golDay=d=>{const n=daysUntil(d);return n===0?"Today":n===-1?"Yesterday":niceDate(d)};
/* the row under a goal you log yourself; the day only shows once the goal is open */
function golLogRow(g,open){const set=g.mode==="set",u=g.unit||"";
  return `<form class="row gl-log" data-form="golLog" autocomplete="off"><input type="hidden" name="id" value="${esc(g.id)}">
   <label class="grow"><span>${set?"Where are you now?":"Did some? Add it"}</span><span class="gl-in"><input name="n" type="number" inputmode="decimal" step="any" min="0" required placeholder="${set?+g.cur:1}" aria-label="${set?"Your number now":"How much to add"}, ${esc(g.title)}"><em>${esc(u)}</em></span></label>
   ${open?`<input type="date" name="d" value="${today()}" max="${today()}" aria-label="Day" required>`:""}<button class="go">${set?"Update":"Add"}</button></form>`}
function golLogList(g){const L=golLog(g).map((l,i)=>({...l,i})).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:b.i-a.i);if(!L.length)return "";
  return `<h3>What you logged</h3><ul class="list gl-list">${(ui.golAll===g.id?L:L.slice(0,5)).map(l=>`<li><span class="grow">${golDay(l.d)}</span><b class="num">${g.mode==="set"?"":+l.n<0?"":"+"}${esc(golAmt(+l.n,g.unit))}</b>${peek?"":`<button class="x" data-act="golLogDel" data-id="${esc(g.id)}" data-l="${esc(l.id)}" aria-label="Remove this entry">✕</button>`}</li>`).join("")}</ul>${L.length>5&&ui.golAll!==g.id&&!peek?`<button class="linkb" data-act="golAll" data-id="${esc(g.id)}">Show all ${L.length}</button>`:""}`}
/* a goal Krishna adds: counted by Duo when it can be, otherwise by hand */
function golFromCoach(a,title,target){const s=GOL_SRC[a.auto],auto=s&&!s.level?a.auto:"",g={id:uid(),at:Date.now(),start:today(),title,cur:+a.cur||0,target,unit:auto?golUnitOf(auto,S):String(a.unit||"").slice(0,20),due:coDate(a.due)};
  if(["week","month"].includes(a.every)){g.every=a.every;g.due=""}
  if(auto){g.src=auto;const id=auto==="study"&&a.subject?coSid(a.subject):"";if(id)g.sub=id}else{g.base=g.every?0:g.cur;g.log=[]}return g}
