/* ---------- Free time + best time to talk ----------
   S.free[day] = {w:[[fromMin,toMin],...], busy:true?}. Minutes from midnight; an end of 0 means midnight (1440).
   Asked for once a day on Today (a nudge, never a blocker). The best window is the longest overlap that hasn't ended yet. */
const FT_FROM=6*60,FT_TO=24*60;
const hm=m=>{m=Math.round(m);const h=Math.floor(m/60)%24,mm=m%60,ap=h<12?"AM":"PM",h12=h%12||12;return h12+(mm?":"+pad(mm):"")+" "+ap};
const hmRange=([a,b])=>{const x=hm(a),y=hm(b);return x.slice(-2)===y.slice(-2)?x.slice(0,-3)+"–"+y:x+" – "+y};
const toMin=v=>{const m=String(v||"").match(/^(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
const freeOf=(X,d)=>X&&X.free&&X.free[d]||null;
const nowMin=()=>{const d=new Date();let m=d.getHours()*60+d.getMinutes();if(d.getHours()<dayStartH())m+=1440;return m};
function overlaps(A,B){const out=[];(A||[]).forEach(([a1,a2])=>(B||[]).forEach(([b1,b2])=>{const s=Math.max(a1,b1),e=Math.min(a2,b2);if(e-s>=10)out.push([s,e])}));return out.sort((x,y)=>x[0]-y[0])}
function bestTalk(A,B){const n=nowMin(),ov=overlaps(A,B).map(([s,e])=>[Math.max(s,n),e]).filter(([s,e])=>e-s>=10);if(!ov.length)return null;
  const live=ov.find(([s])=>s<=n);return live&&live[1]-n>=20?{w:live,now:true}:{w:ov.slice().sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])||a[0]-b[0])[0],now:false}}
function ftBar(w,cls,ov){const span=FT_TO-FT_FROM,P=m=>((Math.max(FT_FROM,Math.min(FT_TO,m))-FT_FROM)/span*100).toFixed(2);
  return `<div class="ftrack ${cls}">${(w||[]).map(([a,b],i)=>`<i style="left:${P(a)}%;width:${(P(b)-P(a)).toFixed(2)}%;--i:${i}" data-tip="${esc(hmRange([a,b]))}"></i>`).join("")}${ov?ov.map(([a,b])=>`<b style="left:${P(a)}%;width:${(P(b)-P(a)).toFixed(2)}%"></b>`).join(""):""}</div>`}
function talkCard(where){if(peek)return "";const t=today(),mine=freeOf(S,t),ids=buddyIds(),y=freeOf(S,addDays(t,-1));
  const presets=[["After school",[15*60,18*60]],["Evening",[19*60,22*60]],["Late night",[21*60,23*60+30]],["Lunch",[12*60,13*60]]];
  const addForm=`<form class="row ftadd" data-form="freeAdd" autocomplete="off"><label class="row" style="gap:6px">From <input type="time" name="a" required step="900" aria-label="Free from"></label><label class="row" style="gap:6px">to <input type="time" name="b" required step="900" aria-label="Free until"></label><button class="go">Add</button></form>`;
  if(!mine){if(where==="duo")return "";
    return `<section class="card wide ftask"><div class="row" style="gap:6px 12px"><h2 class="grow" style="margin:0">When are you free today?</h2><span class="mute" style="font-size:13px">So the app can find you both a time to talk</span></div>
    <div class="row ftq">${y&&(y.w||[]).length?`<button class="go" data-act="freeSame">Same as yesterday <small>${esc(y.w.map(hmRange).join(", "))}</small></button>`:""}${presets.map(([l,w],i)=>`<button data-act="freePreset" data-id="${i}">${esc(l)} <small>${esc(hmRange(w))}</small></button>`).join("")}<button data-act="freeBusy">Busy all day</button></div>${addForm}</section>`}
  const others=ids.map(b=>{const B=buddies[b],theirs=freeOf(B,t),nm=esc(firstName(b));
    if(!theirs)return {row:`<div class="ftrow"><span class="ftn">${nm}</span><div class="ftrack empty"><span>hasn't added today's free time yet</span></div></div>`,msg:`<p class="ftbest mute">Waiting on ${nm}. <button class="linkb" data-act="nudge" data-id="${esc(b)}" data-n="🕒 Add your free time for today so we can find a time to talk">Nudge ${nm}</button></p>`};
    const ov=mine.busy||theirs.busy?[]:overlaps(mine.w,theirs.w),best=mine.busy||theirs.busy?null:bestTalk(mine.w,theirs.w);
    const msg=mine.busy?`You marked today as busy.`:theirs.busy?`${nm} is busy all day today.`:best?`${best.now?`<span class="ftlive"></span>You're both free <b>right now</b>, until ${esc(hm(best.w[1]))}.`:`Best time to talk: <b>${esc(hmRange(best.w))}</b> <span class="mute">(${fmtDur((best.w[1]-best.w[0])*6e4)})</span>`}`:ov.length?`Your shared time today is over.`:`No overlap today. You're free ${esc(mine.w.map(hmRange).join(", "))}, ${nm} is free ${esc(theirs.w.map(hmRange).join(", "))}.`;
    return {row:`<div class="ftrow"><span class="ftn">${nm}</span>${theirs.busy?`<div class="ftrack empty"><span>busy all day</span></div>`:ftBar(theirs.w,"b",ov)}</div>`,msg:`<p class="ftbest">${msg}</p>`}});
  const n=nowMin(),nowP=((Math.max(FT_FROM,Math.min(FT_TO,n))-FT_FROM)/(FT_TO-FT_FROM)*100).toFixed(2);
  const ticks=[6,9,12,15,18,21,24].map(h=>`<span style="left:${((h*60-FT_FROM)/(FT_TO-FT_FROM)*100).toFixed(2)}%">${h===12?"noon":h===24?"12a":(h%12)+(h<12?"a":"p")}</span>`).join("");
  return `<section class="card wide ftcard"><div class="row" style="gap:8px"><h2 class="grow" style="margin:0">Time to talk</h2><details class="ftedit"><summary class="mute">Edit my free time</summary><div class="row" style="margin-top:8px;gap:6px">${mine.busy?"":(mine.w||[]).map((w,i)=>`<span class="tag ftchip">${esc(hmRange(w))}<button class="x" data-act="freeDel" data-id="${i}" aria-label="Remove">✕</button></span>`).join("")}<button data-act="freeBusy">${mine.busy?"Not busy after all":"Busy all day"}</button></div>${mine.busy?"":addForm}</details></div>
   <div class="ftgrid"><div class="ftticks">${ticks}</div><div class="ftrow"><span class="ftn">You</span>${mine.busy?`<div class="ftrack empty"><span>busy all day</span></div>`:ftBar(mine.w,"m")}</div>${others.map(o=>o.row).join("")}${n>=FT_FROM&&n<=FT_TO?`<i class="ftnow" style="--p:${nowP/100};left:calc(64px + (100% - 64px) * ${nowP/100})"></i>`:""}</div>${others.map(o=>o.msg).join("")||`<p class="mute">Your duo shows up here once they sign in.</p>`}</section>`}
function freeSet(fn){const t=today();change(()=>{S.free=S.free||{};const cur=S.free[t]&&!S.free[t].busy?S.free[t].w:[];let w=fn(cur.slice()).filter(x=>x[1]>x[0]).sort((x,y)=>x[0]-y[0]);const m=[];w.forEach(x=>{const l=m[m.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else m.push(x.slice())});S.free[t]=m.length?{w:m,at:Date.now()}:null;if(!S.free[t])delete S.free[t];freePrune()})}
function ckPrune(){const keep=addDays(today(),-3);Object.keys(S.ckSkip||{}).forEach(k=>{const d=k.split("|").find(x=>/^\d{4}-/.test(x));if(d&&d<keep)delete S.ckSkip[k]})}
function freePrune(){const keep=addDays(today(),-14);Object.keys(S.free||{}).forEach(k=>{if(k<keep)delete S.free[k]})}
