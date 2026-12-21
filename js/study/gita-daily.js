const gitaOrder=(()=>{let s=108;const r=()=>(s=(s*16807)%2147483647)/2147483647,o=GITA.map((_,i)=>i);for(let i=o.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o})();
const dayNum=k=>{const[y,m,d]=String(k).split("-").map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
/* day verse walks a fixed shuffle one step a day, so it never repeats two days running; session verses take the next steps after it, so they never match the day's verse */
const gitaPos=k=>((dayNum(k)%GITA.length)+GITA.length)%GITA.length;
const gitaDay=k=>GITA[gitaOrder[gitaPos(k||today())]];
const gitaFor=x=>{const k=dayOf(x.start),n=S.time.filter(e=>e.cat==="Study"&&dayOf(e.start)===k).sort((a,b)=>a.start-b.start).findIndex(e=>e.id===x.id);return GITA[gitaOrder[(gitaPos(k)+1+Math.max(0,n)%(GITA.length-1))%GITA.length]]};
const gitaHTML=(q,cls)=>`<figure class="gita ${cls||""}"><span class="gk">Krishna · Bhagavad Gita ${q[0]}</span><blockquote>${esc(q[1])}</blockquote></figure>`;
/* note prompt after a study session */
function askNote(subjectId){const x=S.time.filter(e=>e.cat==="Study"&&(e.subjectId||"")===(subjectId||"")&&e.end&&Date.now()-e.end<15*6e4).sort((a,b)=>b.end-a.end)[0];if(!x)return;const s=subjectId&&subjOf(S,subjectId),q=gitaFor(x);
  document.getElementById("notebar")?.remove();const el=document.createElement("form");el.id="notebar";el.className="notebar";el.autocomplete="off";
  el.innerHTML=gitaHTML(q,"after")+(s?`<label>For your ${esc(s.name)} notebook: what did you cover?</label><div class="row"><input autocomplete="off" name="n" maxlength="140" placeholder="e.g. Ch 6 practice, normal distributions" class="grow"><button class="go">Save</button><button type="button" data-skip>Skip</button></div>`:`<div class="row" style="justify-content:flex-end"><button type="button" data-skip>Close</button></div>`);
  document.body.appendChild(el);const inp=el.querySelector("input");if(inp)setTimeout(()=>inp.focus(),50);
  el.addEventListener("submit",ev=>{ev.preventDefault();ev.stopPropagation();if(!inp)return el.remove();const v=inp.value.trim().slice(0,140);if(v){x.note=v;save();toast("Written in your notebook")}el.remove()});
  el.querySelector("[data-skip]").onclick=()=>el.remove();clearTimeout(askNote.t);askNote.t=setTimeout(()=>{if(!inp||document.activeElement!==inp)el.remove()},6e4)}
