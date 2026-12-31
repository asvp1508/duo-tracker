/* ---------- Copy: the conversation as plain text, to paste into another app ----------
   Made from the texts this device already has open, so it costs no Firestore reads. The movie app reads this exact format, so tell that
   project before changing it. Oldest first, a date line before each day, then one line per text:
     2026-12-30
     [10:15 PM] Arjun: text
       a second line of the same text starts with two spaces
   Pictures and sound become a word in brackets. Unsent texts, cleared texts and the app's own lines (missed call, goal done) are left out. */
const ctxOff=new Set(); /* days switched off */
const ctxTime=t=>{const d=new Date(t),h=d.getHours();return (h%12||12)+":"+pad(d.getMinutes())+(h<12?" AM":" PM")};
const ctxName=id=>nameOf(id).replace(/[\s:]+/g," ").trim().split(" ")[0]||"Them";
const ctxKind=x=>x.sk?"[sticker]":x.g?"[gif]":x.v?"[voice note]":x.i?(x.i.g?"[drawing]":"[photo]"):"";
const ctxBody=x=>[ctxKind(x),x.sk?"":x.x.trim()].filter(Boolean).join(" ").replace(/\r\n?|[\u2028\u2029]/g,"\n").replace(/\n/g,"\n  ");
function ctxDays(){const by=new Map();
  for(const x of chatAll()){if(x.s||x.pend||!ctxBody(x))continue;const d=dk(new Date(x.t));by.has(d)?by.get(d).push(x):by.set(d,[x])}
  return [...by]}
const ctxPicked=()=>ctxDays().filter(([d])=>!ctxOff.has(d));
const ctxText=days=>days.map(([d,L])=>d+"\n"+L.map(x=>`[${ctxTime(x.t)}] ${ctxName(x.from)}: ${ctxBody(x)}`).join("\n")).join("\n\n")+"\n";
const ctxSum=days=>days.reduce((a,[,L])=>a+L.length,0),ctxPl=n=>n.toLocaleString("en-US")+" text"+(n===1?"":"s");
/* chatPush keeps only each person's newest texts, so say where a full side starts */
function ctxStart(){const L=[];
  for(const id in CHAT){const f=chatFrom(id),m=CHAT[id].m;if((f===me||buddies[f])&&m.length>=CHAT_MAX-200&&+m[0].t>chatClr())L.push(`${chatWhoIs(f)==="You"?"Yours":esc(firstName(f))+"’s"} start ${esc(niceDate(dk(new Date(m[0].t))))} at ${ctxTime(m[0].t)}.`)}
  return L.length?`<p class="mute">Duo keeps only the newest ${CHAT_MAX-200} to ${CHAT_MAX} texts from each of you. ${L.join(" ")} Any older ones aren’t here.</p>`:""}

function ctxHTML(){
  const days=ctxDays(),on=days.filter(([d])=>!ctxOff.has(d)),n=ctxSum(on),all=on.length===days.length;
  if(!days.length)return `<p class="mute">${chatReady?"No texts to copy yet.":"Loading messages…"}</p>`;
  return `<div class="row ctxgo"><button type="button" class="go" data-act="ctxCopy"${n?"":" disabled"}>Copy ${ctxPl(n)}</button><button type="button" data-act="ctxSave"${n?"":" disabled"}>Save as a file</button></div>
  <p class="mute">Plain text with names and times. If a big copy doesn’t paste, save the file instead.</p>${ctxStart()}
  <div class="row ctxall"><b class="grow">Days</b><button type="button" data-act="ctxAll">${all?"Pick none":"Pick all"}</button></div>
  ${days.slice().reverse().map(([d,L])=>`<button type="button" role="checkbox" class="ctxday" aria-checked="${!ctxOff.has(d)}" data-act="ctxDay" data-id="${d}"><i aria-hidden="true"></i><span class="grow">${esc(niceDate(d))}</span><small>${ctxPl(L.length)}</small></button>`).join("")}`}
function ctxPaint(id){const b=document.getElementById("cpBody");if(!b)return;const y=b.scrollTop;b.innerHTML=ctxHTML();b.scrollTop=y;
  const f=b.querySelector(id?`[data-act="ctxDay"][data-id="${id}"]`:`[data-act="ctxAll"]`);if(f)f.focus({preventScroll:true})}

/* the older way to copy, for browsers that refuse the first one */
function ctxOldCopy(t){const a=document.createElement("textarea");a.value=t;a.readOnly=true;a.style.cssText="position:fixed;top:0;left:0;opacity:0;font-size:16px";
  document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();return ok}
async function ctxCopy(){const days=ctxPicked();if(!days.length)return;const t=ctxText(days);let ok=false;
  try{await navigator.clipboard.writeText(t);ok=true}catch(e){ok=ctxOldCopy(t)}
  toast(ok?ctxPl(ctxSum(days))+" copied":"Couldn't copy that. Try Save as a file.")}
/* an app opened from the iPhone Home Screen can't download, so phones get the share sheet (Save to Files) */
async function ctxSave(){const days=ctxPicked();if(!days.length)return;
  const a=days[0][0],b=days[days.length-1][0],file=new File([ctxText(days)],`duo-texts-${a}${a===b?"":"-to-"+b}.txt`,{type:"text/plain"});
  if(matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file]});return}catch(e){if(e&&e.name==="AbortError")return}}
  trDownload(file);toast(ctxPl(ctxSum(days))+" saved")}
function ctxDay(d){ctxOff.has(d)?ctxOff.delete(d):ctxOff.add(d);ctxPaint(d)}
function ctxAll(){const D=ctxDays().map(([d])=>d),all=D.every(d=>!ctxOff.has(d));ctxOff.clear();if(all)D.forEach(d=>ctxOff.add(d));ctxPaint()}
