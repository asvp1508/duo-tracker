/* ---------- clean layout: the 5 places (Dec 25) ----------
   Every tab lives inside one of 5 places: [key, name, icon, its tabs]. A tab nobody put anywhere shows up in Me, so a new one is
   never lost. Tapping a place opens the tab you last used there. On a laptop the open place lists its tabs under it; on a
   phone they're a row of buttons under the header (#subs). */
const LY_PLACES=[["today","Today","today",["today","todo","calendar","coach"]],["study","Study","study",["study","cards","grades","college","time"]],
  ["body","Body","body",["food","gym","sleep","closet"]],["us","Us","duo",["chat","duo","dharma"]],
  ["me","Me","me",["me","goals","skills","reflect","stats","money","movie","settings"]]];
IC.body='<circle cx="12" cy="5" r="2.3"/><path d="M5 9.2c4.5 1.4 9.5 1.4 14 0M12 10.3v4.2M12 14.5l-3 6M12 14.5l3 6"/>';
IC.me='<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>';
const lyName=k=>k==="me"?"Overview":(TABS.find(t=>t[0]===k)||[])[1]||"";
/* the tabs of a place you can see right now */
function lyTabs(key){const P=LY_PLACES.find(p=>p[0]===key),all=new Set(LY_PLACES.flatMap(p=>p[3]));
  const L=key==="me"?[...P[3],...TABS.map(t=>t[0]).filter(k=>!all.has(k))]:P[3];
  return L.filter(k=>TABS.some(t=>t[0]===k)&&!featOff(k)&&(k!=="chat"||!chatOff()))}
const lyPlaceOf=k=>(LY_PLACES.find(p=>p[3].includes(k))||LY_PLACES[4])[0];
/* where a tap on a place goes: the tab you last had open there */
const lyAt={};
const lyGoes=key=>{const L=lyTabs(key);return L.includes(lyAt[key])?lyAt[key]:L[0]};
function lyNav(){const now=lyPlaceOf(tab);lyAt[now]=tab;
  return `<div class="q-brand"><span>D</span>Duo Tracker</div>`+LY_PLACES.map(([key,name,ic])=>{const L=lyTabs(key),on=key===now;if(!L.length)return "";
    return `<button data-tab="${on?L[0]:lyGoes(key)}" class="pm ly-place${on?" on":""}"${on?' aria-current="true"':""}>${icon(ic)}<span>${name}</span>${key==="us"?'<b class="nbadge" id="chatBadge"></b>':""}</button>`
      +(on&&L.length>1?`<div class="ly-sub">${L.map(k=>`<button data-tab="${k}" class="${k===tab?"on":""}"${k===tab?' aria-current="page"':""}>${lyName(k)}</button>`).join("")}</div>`:"")}).join("")}
/* the phone's row of tabs, under the header; Me shows tiles instead */
const lySubs=document.createElement("nav");lySubs.id="subs";lySubs.setAttribute("aria-label","In this place");document.querySelector(".top").after(lySubs);
function lySubsPaint(){const L=lyTabs(lyPlaceOf(tab)),h=!lookClean()||!me||!rlOpen||tab==="me"||L.length<2?"":L.map(k=>`<button data-tab="${k}" class="${k===tab?"on":""}"${k===tab?' aria-current="page"':""}>${k==="me"?"‹ Me":lyName(k)}</button>`).join("");
  if(lySubs.dataset.h===h)return;lySubs.dataset.h=h;lySubs.innerHTML=h;const b=lySubs.querySelector(".on");if(b)lySubs.scrollLeft=b.offsetLeft-lySubs.clientWidth/2+b.offsetWidth/2}
