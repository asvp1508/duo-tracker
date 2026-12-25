/* ---------- your day, 3 at a time: the card on Today and the bar that brings you back (Dec 25) ----------
   The list (js/guide/day-list.js) is cut into groups of 3 and Today shows one group. Finish it and the next one comes up.
   The evening things are their own group and wait until 6 PM. "Skip" drops one for today and the next one moves up.
   S.dg = {set: {key: 1|0} what you switched on or off, skip: {d: day, k: [keys]}}. What's done is never stored here. */
const dgS=()=>S.dg||{};
const dgOn=x=>{const v=(dgS().set||{})[x.k];return v==null?!x.off:!!v};
const dgSkipped=()=>{const s=dgS().skip;return s&&s.d===today()?s.k:[]};
const dgHour=()=>{const h=new Date().getHours();return h<dayStartH()?h+24:h};
const dgEve=()=>dgHour()>=DG_EVE;
/* today's things, each with its done state worked out once */
function dgList(){const sk=dgSkipped(),soft=gentle(),h=dgHour();
  return DG_ALL.filter(x=>dgOn(x)&&!sk.includes(x.k)&&(!soft||x.quiet)&&(!x.has||x.has())).map(x=>({x,done:!!x.done()})).filter(r=>r.done||!r.x.till||h<r.x.till)}
function dgGroups(L){const out=[];[L.filter(r=>!r.x.eve),L.filter(r=>r.x.eve)].forEach((P,e)=>{for(let i=0;i<P.length;i+=3)out.push({eve:!!e,L:P.slice(i,i+3)})});
  out.forEach(g=>g.done=g.L.every(r=>r.done));return out}
/* the group you're on: the one you tapped, or the first with something left (the evening ones only from 6 PM); -1 = nothing for now */
function dgAt(G){const p=ui.dgPick;if(p&&p.d===today()&&G[p.i]&&!G[p.i].done)return p.i;return G.findIndex(g=>!g.done&&(!g.eve||dgEve()))}
const dgNext=()=>{const G=dgGroups(dgList()),i=dgAt(G);return i<0?null:G[i].L.find(r=>!r.done).x};
/* Today's own little invite for something is dropped while the guide is already asking for it */
const dgAsks=k=>!peek&&!nfFresh()&&dgList().some(r=>r.x.k===k);

const dgRow=({x,done})=>`<li class="dgrow${done?" done":""}" data-dg="${x.k}"><span class="dgic">${done?"<b>✓</b>":icon(x.ic)}</span><span class="grow"><b>${esc(x.n())}</b><small>${done?"Done":esc(x.s())}</small></span>${done?"":`<button class="linkb" data-act="dgSkip" data-id="${x.k}" aria-label="Skip for today: ${esc(x.n())}">Skip</button><button class="go" data-act="dgGo" data-id="${x.k}" aria-label="${x.b}: ${esc(x.n())}">${x.b}</button>`}</li>`;
function dgCard(){if(peek||nfFresh())return "";const L=dgList(),G=dgGroups(L),i=dgAt(G),n=L.filter(r=>r.done).length,wait=G.filter(g=>g.eve).flatMap(g=>g.L).filter(r=>!r.done).length;
  const bar=G.length?`<div class="dgbar" role="group" aria-label="${n} of ${L.length} done">${G.map((g,j)=>`<button data-act="dgPick" data-id="${j}" class="${j===i?"on":""}" style="flex:${g.L.length}" aria-label="Group ${j+1}, ${g.L.filter(r=>r.done).length} of ${g.L.length} done"${g.done?" disabled":""}>${g.L.map(r=>`<i${r.done?' class="on"':""}></i>`).join("")}</button>`).join("")}</div>`:"";
  const head=(t,s)=>`<div class="row dghead"><h2 class="grow">${t}</h2><span class="mute">${s}</span><button class="linkb" data-act="dgEdit">Edit</button></div>`;
  if(!L.length)return `<section class="card wide dgcard">${head("Your day, 3 at a time",dgSkipped().length?"Nothing left today":"Nothing picked")}</section>`;
  if(i<0)return `<section class="card wide dgcard">${head(wait?"That's it until tonight":"That's your whole day done",`${n} of ${L.length} done`)}${bar}${wait?`<p class="mute dgwait">${wait} more from 6 PM. <button class="linkb" data-act="dgPick" data-id="${G.findIndex(g=>g.eve&&!g.done)}">Do ${wait>1?"them":"it"} now</button></p>`:""}</section>`;
  return `<section class="card wide dgcard">${head(G[i].eve?"Before you sleep":"Your day, 3 at a time",`${n} of ${L.length} done`)}${bar}<ul class="dglist">${G[i].L.map(dgRow).join("")}</ul></section>`}

/* open one: right here, or on its tab with the card lit up and a bar that takes you to the next */
function dgGo(k){const x=DG_ALL.find(y=>y.k===k);if(!x)return;ui.dgOn=null;if(NF)nfClose();
  if(x.k==="refl")rfDay=today();if(x.k==="line")ui.ylDay=today();
  if(x.tab!=="today")ui.dgOn=k;
  if(x.does){x.does();dgBar();return}
  goTo(x.tab);dgLight(x.at);
  /* some tabs grow a moment after they open, so line it up once more */
  setTimeout(()=>{if(ui.dgOn===k&&tab===x.tab)dgLight(x.at)},250)}
function dgLight(at){const el=document.querySelector(at);if(!el)return;const c=el.closest(".card")||el;c.scrollIntoView({block:c.getBoundingClientRect().height>innerHeight*.45?"start":"center"});
  c.classList.add("nfhl");clearTimeout(dgLight.t);dgLight.t=setTimeout(()=>document.querySelectorAll(".nfhl").forEach(e=>{if(!NF)e.classList.remove("nfhl")}),3500)}
function dgBar(){let b=document.getElementById("dgBar");const x=ui.dgOn&&DG_ALL.find(y=>y.k===ui.dgOn);
  if(x&&tab==="today")ui.dgOn=null;
  if(!x||!me||!rlOpen||peek||NF||tab!==x.tab){if(b)b.remove();return}
  const done=x.done(),nx=done?dgNext():null;
  const h=`<span class="grow" aria-live="polite">${done?`<b>✓ Done.</b> ${nx?"Next: "+esc(nx.n()):"That's everything for now."}`:`<b>${esc(x.n())}</b>`}</span>${nx?`<button class="go" data-act="dgGo" data-id="${nx.k}">${nx.b}</button>`:""}<button data-tab="today">${nx?"Today":"Back to Today"}</button>`;
  if(!b){b=document.createElement("section");b.id="dgBar";b.setAttribute("aria-label","Your day");document.body.appendChild(b)}
  if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h;b.classList.toggle("ok",done)}}

/* Edit: pick what's in your day */
function dgSheet(){document.getElementById("dgSheet")?.remove();const el=document.createElement("div");el.className="sheet";el.id="dgSheet";
  el.innerHTML=`<form><h2>What's in your day</h2><p class="mute">Things that don't apply today, like flashcards with none due, stay out by themselves.</p>${DG_ALL.map(x=>`<label class="opt"><input type="checkbox" name="${x.k}"${dgOn(x)?" checked":""}><span>${esc(x.k==="study"?"Study for 25 minutes":x.k==="skills"?"Your daily skills":x.n())}</span></label>`).join("")}<div class="row dgsave"><button type="button" data-x>Cancel</button><button class="go">Save</button></div></form>`;
  document.body.appendChild(el);
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest("[data-x]"))el.remove()});
  el.querySelector("form").addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();const set={};DG_ALL.forEach(x=>{set[x.k]=e.target.elements[x.k].checked?1:0});el.remove();ui.dgPick=null;change(()=>{S.dg={...dgS(),set}},"Saved")})}
