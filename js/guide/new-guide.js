/* ---------- new features guide (Dec 24) ----------
   "What's new" lists every new feature. Picking one takes you to where it lives, lights it up and shows a small box that
   says what it is, with Back and Next, so you can go through them one by one.
   S.newSeen = {feature key: 1} is saved in your own account, so each person has their own ticks on every device. */
let NF=null; /* the feature you're on */
const nfSeen=()=>S.newSeen||{};
const nfCount=()=>NF_ALL.filter(x=>nfSeen()[x[0]]).length;
const nfFind=k=>NF_ALL.find(x=>x[0]===k);
/* the first one you haven't seen, looking on from where you are */
function nfNext(){const i=NF?NF_ALL.indexOf(NF)+1:0;return NF_ALL.slice(i).concat(NF_ALL.slice(0,i)).find(x=>!nfSeen()[x[0]])}

function newsSheet(){nfClose();document.getElementById("newsSheet")?.remove();
  const n=nfCount(),all=NF_ALL.length,el=document.createElement("div");el.className="sheet";el.id="newsSheet";
  el.innerHTML=`<form class="nflist"><h2>What's new</h2><p class="mute">${n<all?`${all} new features. Go through them one by one, or tap any of them to go straight there.`:"You've seen all of them. Play it again whenever you like, on your phone or your laptop."}</p>
   <div class="nfbar"><i style="width:${n/all*100}%"></i></div><p class="mute nfn">${n} of ${all} seen</p>
   ${NF_LIST.map(([g,L])=>`<h3>${g}</h3><div class="nfgrid">${L.map(([k,t,name])=>`<button type="button" data-nk="${k}"${nfSeen()[k]?' class="seen"':""}>${icon(t)}<span>${esc(name)}</span>${nfSeen()[k]?'<b aria-label="seen">✓</b>':""}</button>`).join("")}</div>`).join("")}
   <div class="row nfgo"><button type="button" data-x>Close</button>${n?`<button type="button"${n<all?"":' class="go"'} data-replay>Play from the start</button>`:""}${n<all?`<button type="button" class="go" data-next>${n?"Keep going":"Start"}</button>`:""}</div></form>`;
  document.body.appendChild(el);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-nk]");
    if(b){el.remove();nfGo(b.dataset.nk)}else if(e.target.closest("[data-next]")){el.remove();nfGo(nfNext()[0])}else if(e.target.closest("[data-replay]")){el.remove();nfReplay()}
    else if(e.target===el||e.target.closest("[data-x]"))el.remove()})}

/* from the first one again: the ticks clear, so "Keep going" works on the replay too, on any device */
function nfReplay(){S.newSeen={};nfGo(NF_ALL[0][0])}

/* go to one feature */
function nfGo(k){NF=nfFind(k);if(!NF)return nfClose();
  if(!nfSeen()[k]){S.newSeen={...nfSeen(),[k]:1};save()}
  if(typeof bookState!=="undefined"&&bookState)closeBook();
  goTo(NF[1]);nfShow();
  /* some tabs grow a moment after they open (the sleep dial), so line it up once more */
  clearTimeout(nfGo.t);nfGo.t=setTimeout(()=>{if(NF&&NF[0]===k&&tab===NF[1])nfShow()},250)}
function nfClose(){NF=null;document.getElementById("nfBox")?.remove();document.querySelectorAll(".nfhl").forEach(e=>e.classList.remove("nfhl"))}
const nfSpot=()=>NF&&tab===NF[1]&&!peek?document.querySelector(NF[4]):null;

/* the box, redrawn with the page */
function nfPaint(){let box=document.getElementById("nfBox");if(!NF||!me||!rlOpen){if(box)nfClose();return}
  const [k,t,name,text,,act]=NF,i=NF_ALL.indexOf(NF),here=tab===t&&!peek,last=i===NF_ALL.length-1;
  document.querySelectorAll(".nfhl").forEach(e=>e.classList.remove("nfhl"));const spot=nfSpot();if(spot)spot.classList.add("nfhl");
  if(!box){box=document.createElement("section");box.id="nfBox";box.setAttribute("aria-label","New features guide");document.body.appendChild(box)}
  const can=act&&here&&(k!=="air"||airCanSend());
  const h=`<div class="row"><small class="grow">New · ${i+1} of ${NF_ALL.length}</small><button class="linkb" data-act="newsGo">See all</button><button class="x" data-act="nfClose" aria-label="Close the guide">✕</button></div>
   <h3>${esc(name)}</h3><p aria-live="polite">${esc(text)}</p>
   <div class="row nfbtns"><button data-act="nfStep" data-id="-1"${i?"":" disabled"}>Back</button>${!here?`<button data-act="nfGo" data-id="${k}">Take me there</button>`:can?`<button data-act="${act}">Try it</button>`:""}<button class="go" data-act="nfStep" data-id="1">${last?"Finish":"Next"}</button></div>`;
  if(box.dataset.h!==h){box.dataset.h=h;box.innerHTML=h}}

/* bring the feature into view; the box moves to the top if it would cover it */
function nfShow(){nfPaint();const box=document.getElementById("nfBox"),spot=nfSpot();if(!box)return;box.classList.remove("up");if(!spot)return;
  const fixed=getComputedStyle(spot).position==="fixed";if(!fixed){const tall=spot.getBoundingClientRect().height>innerHeight*.45;spot.scrollIntoView({block:tall?"start":"center"})}
  /* how much of it the box hides, at the bottom and at the top; pick the better place */
  const hid=()=>{const a=spot.getBoundingClientRect(),b=box.getBoundingClientRect();return a.right<b.left||a.left>b.right?0:Math.max(0,Math.min(a.bottom,innerHeight,b.bottom)-Math.max(a.top,0,b.top))};
  const low=hid();if(!low)return;box.classList.add("up");if(hid()>=low)box.classList.remove("up")}

/* Today: a small reminder until you've seen them all or put it away */
function nfToday(){if(peek||NF||S.newOff||nfFresh())return "";const n=nfCount(),all=NF_ALL.length;if(n>=all)return "";
  return `<div class="card wide row nftoday"><span class="grow"><b>${all} new features to explore</b><br><span class="mute">${n?`${n} seen so far.`:"A short guide takes you through them."}</span></span><button class="go" data-act="newsGo">${n?"Keep going":"Show me"}</button><button class="linkb" data-act="nfOff">Hide</button></div>`}
/* a brand new account gets the welcome tour instead: everything is new to them */
const nfFresh=()=>!S.subjects.length&&!S.time.length&&!S.sleep.length&&!S.todos.length;
