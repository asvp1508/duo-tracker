/* Lantern river, the words on top: tonight's line, the lantern you tapped, and which night you're floating past. */
const riverHTML=()=>`<div class="wd-top"><small>LANTERN RIVER</small><h2>One good thing a night</h2><p class="rv-sub"></p></div><div class="rv-when" aria-live="polite"></div><div class="rv-pan"></div>`;
const rvLong=d=>parseD(d).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
function riverPanel(K,el,A,write){
  const cv=el.querySelector("canvas"),pan=el.querySelector(".rv-pan"),when=el.querySelector(".rv-when"),duo=buddyIds()[0]?firstName(buddyIds()[0]):"";let sel=null,sure=false,last="";
  const share=on=>duo?`<label class="rv-sh"><input type="checkbox" name="sh"${on?" checked":""}><span>Let ${esc(duo)} see it</span></label>`:"";
  function paint(){const t=lnTonight(),l=sel&&sel.l,N=lnLive().length;el.querySelector(".rv-sub").textContent=N>1?N+" lanterns on the water. Drag to float back through them.":N?"Your first lantern is on the water. Tomorrow it gets company.":"Write one line and it floats off as a lantern. The small lamps are full days you've already had.";
    if(l)pan.innerHTML=`<div class="rv-card k${l.k}"><small>${esc(l.k===1?l.who+" · ":"")}${esc(rvLong(l.d))}</small><p>${esc(l.x)}</p><div class="rv-row">${l.k===0?share(l.sh)+`<button type="button" data-rv="del">${sure?"Remove for good?":"Remove"}</button>`:""}<button type="button" data-rv="x">Close</button></div></div>`;
    else if(t)pan.innerHTML=`<div class="rv-done"><p>Tonight's lantern is lit.</p><button type="button" data-rv="mine">Read it</button></div>`;
    else pan.innerHTML=`<form class="rv-form" autocomplete="off"><input name="x" maxlength="200" enterkeyhint="done" placeholder="One good thing about today" aria-label="One good thing about today"><div class="rv-row">${share(lsGet(".lnSh",0)===1)}<button class="rv-go">Light it</button></div></form>`}
  const pick=i=>{sel=i;sure=false;if(i){A.cam.to(i.z-RV_NEAR-(i.l.k===2?-.6:0));if(sndOn("alert"))tones([[i.l.k===2?1318.5:1046.5,0,1.6]],.035)}paint()};
  pan.addEventListener("submit",e=>{e.preventDefault();const f=e.target,x=f.x.value.trim();if(!x){f.x.focus();return}const sh=!!(f.sh&&f.sh.checked);lsSet(".lnSh",sh?1:0);f.x.blur();f.x.value="";const l=lnAdd(x,sh);sel=null;A.fill();A.launch(l.id)});
  pan.addEventListener("click",e=>{const b=e.target.closest("[data-rv]");if(!b)return;const k=b.dataset.rv;if(k==="x")pick(null);else if(k==="mine"){const t=lnTonight();pick(A.items.find(i=>t&&i.l.id===t.id)||null)}
    else if(k==="del"&&sel){if(!sure){sure=true;paint();pan.querySelector("[data-rv=del]").focus();return}const id=sel.l.id;sel=null;sure=false;lnDel(id);A.fill()}});
  pan.addEventListener("change",e=>{if(e.target.name!=="sh"||!sel||sel.l.k)return;const o=LN.L.find(l=>l.id===sel.l.id);if(o)lnSave({...o,sh:e.target.checked,at:Date.now()})});
  let g=null;cv.addEventListener("pointerdown",e=>{e.preventDefault();document.activeElement?.blur?.();try{cv.setPointerCapture(e.pointerId)}catch(x){}g={x:e.clientX,y:e.clientY,m:0,t:performance.now()};A.cam.v=0;A.cam.goal=null});
  cv.addEventListener("pointermove",e=>{if(!g){cv.style.cursor=e.pointerType==="mouse"&&A.hit(e.clientX,e.clientY)?"pointer":"grab";return}const dy=e.clientY-g.y,n=performance.now(),dt=Math.max(8,n-g.t)/1000;g.m+=Math.abs(dy)+Math.abs(e.clientX-g.x);g.x=e.clientX;g.y=e.clientY;g.t=n;if(g.m>8){const k=10/K.H;A.cam.z+=dy*k;A.cam.v=A.cam.v*.6+dy*k/dt*.4}});
  const up=e=>{if(!g)return;const tap=g.m<=8;g=null;if(tap&&e.type==="pointerup"){const i=A.hit(e.clientX,e.clientY);if(i||sel)pick(i)}};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{e.preventDefault();A.cam.push(-e.deltaY*.022)},{passive:false});
  if(write)setTimeout(()=>pan.querySelector("[name=x]")?.focus(),900);
  return {refresh(){if(sel){const id=sel.l.id;sel=A.items.find(i=>i.l.id===id)||null}const f=pan.querySelector("[name=x]");if(f&&f.value&&!sel)return;paint()},back(){if(sel){pick(null);return true}return false},
    key(e){const v={ArrowUp:5,ArrowDown:-5,PageUp:14,PageDown:-14}[e.key];if(v&&!(e.target.matches&&e.target.matches("input"))){e.preventDefault();A.cam.push(v)}},
    tick(){const n=Math.round(A.cam.z/RV_STEP),s=n<1?"":n===1?"Last night":n+" nights ago · "+niceDate(addDays(today(),-n));if(s!==last){last=s;when.textContent=s}}}}
