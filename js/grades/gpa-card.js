/* ---------- GPA card on the Grades tab: the two numbers, this semester and "what if" ----------
   What-if grades live in ui.gpWi, so they're never saved. The parts that open are in gpa-parts.js. */
const gpSel=(kind,id,arr,v,label,first)=>`<select data-gp="${kind}" data-gid="${esc(id)}" aria-label="${esc(label)}">${first!=null?`<option value="">${first}</option>`:""}${arr.map(o=>{const [k,n]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}"${k===v?" selected":""}>${esc(n)}</option>`}).join("")}</select>`;
const GP_YRS=["9","10","11","12"].map(y=>[y,yrName(y)]);
/* only what-ifs for classes still on the list */
const gpWi=()=>{const w=ui.gpWi||{},o={};gpRows().forEach(r=>{if(w[r.k])o[r.k]=w[r.k]});return o};
const gpDiff=(a,b)=>{const d=+(+gpF(a)-+gpF(b)).toFixed(2);return d?`<span class="${d>0?"gpup":"gpdn"}">${d>0?"+":"−"}${Math.abs(d).toFixed(2)}</span>`:`<span class="mute">same</span>`};
function gpRow(r,wi){const plan=r.k[0]==="p";
  return `<li class="gprow"><b class="gpname">${esc(r.name)}</b><span class="gpg">${r.g?`<b>${r.g}</b> <span class="mute">${pct(r.p)}</span>`:`<span class="mute">no grade yet</span>`}</span>
   ${gpSel("lv",r.k,plan?LEVELS:GP_LV,r.lv,r.name+" level")}
   <label class="gpwi">What if ${gpSel("wi",r.k,GP_L,wi[r.k]||"",r.name+" what if","–")}</label>
   ${plan?`<button class="x" data-act="gpHide" data-id="${esc(r.k.slice(2))}" aria-label="Leave ${esc(r.name)} out">✕</button>`:""}</li>`}
function gpWhatLine(now,wi){if(!Object.keys(wi).length)return `<p class="mute gpwl">Pick a "What if" grade on any class to see what your GPA becomes.</p>`;
  const x=gpAll(wi).all;if(!x)return "";const o=now.all;
  return `<p class="gpwl on" role="status">With those grades: <span><b>${gpF(x.w)}</b> weighted${o?" "+gpDiff(x.w,o.w):""}</span> <span><b>${gpF(x.u)}</b> unweighted${o?" "+gpDiff(x.u,o.u):""}</span></p>`}
function gpaCard(){const now=gpAll(),wi=gpWi(),rows=gpRows(),t=gpNow(),N=now.all,graded=rows.some(r=>r.k[0]==="c"&&r.g);
  const big=(l,v)=>`<div><b class="num">${v==null?"–":gpF(v)}</b><span>${l}</span></div>`;
  return `<section class="card wide gpacard"><h2>GPA</h2>
   <div class="gpnums">${big("Weighted",N&&N.w)}${big("Unweighted",N&&N.u)}</div>
   ${N?`<p class="mute gpsub">Everything so far, ${N.n} semester class${N.n===1?"":"es"}.</p>`:`<p class="mute gpsub">Shows up once a class below has a grade, or put in the GPA from your transcript.</p>`}
   <div class="row gpterm"><h3>This semester</h3>${gpSel("y","",GP_YRS,t.y,"Grade you're in",t.y?null:"Your year")}${gpSel("s","",[["1","Semester 1"],["2","Semester 2"]],t.s,"Semester")}${now.term?`<span class="mute">${gpF(now.term.w)} weighted · ${gpF(now.term.u)} unweighted</span>`:""}</div>
   ${rows.length?`<ul class="gplist">${rows.map(r=>gpRow(r,wi)).join("")}</ul>${gpWhatLine(now,wi)}
   <div class="row"><button data-act="gpFill" data-id="A">All A's</button><button data-act="gpFill" data-id="B">All B's</button>${Object.keys(wi).length?`<button data-act="gpFill" data-id="">Clear</button>`:""}<span class="grow"></span>${graded?`<button data-act="gpFinish">Finish this semester</button>`:""}</div>`
   :`<p class="mute">Your classes show up here by themselves once you add them as courses on this tab.</p>`}
   ${gpPastPart()}${gpRulesPart()}</section>`}
