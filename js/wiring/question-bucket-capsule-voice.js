/* ---------- wiring ---------- */
{const _duo=V.duo;V.duo=()=>{const h=_duo();return peek||!buddyIds().length?h:dqCard("duo")+h+bucketCard()+capsCard()}}
{const _se=V.settings;V.settings=()=>{const h=_se();return h.replace(/(<section class="card wide"><h2>Study focus<\/h2>)/,m=>seasonCard()+m)}}

Object.assign(ACT,{
  dqEdit:()=>{ui.dqEdit=true;render();setTimeout(()=>document.querySelector('form[data-form="dq"] input')?.focus(),30)},
  bucketDo:(id,b)=>{const it=bucketAll().find(x=>x.id===id);if(!it)return;const note=prompt("You did it! 🎉 Add a line to remember it by (optional):","");if(note===null)return;burst(b,true);
    change(()=>{if(it.own===me){const x=(S.bucket||[]).find(y=>y.id===id);if(x){x.done=Date.now();x.note=String(note).slice(0,140)}}else S.bucketDid={...(S.bucketDid||{}),[id]:{at:Date.now(),note:String(note).slice(0,140)}}},"Ticked off: "+it.text)},
  bucketDel:id=>change(()=>{S.bucket=(S.bucket||[]).filter(x=>x.id!==id)},"Removed"),
  capNew:()=>{ui.capNew=!ui.capNew;render()},
  capOpen:(id,b)=>{lsSet(".capOpen."+id,Date.now());burst(b,true);render()},
  capDel:id=>change(()=>{S.caps=(S.caps||[]).filter(c=>c.id!==id)},"Letter deleted"),
  frzUse:()=>{const L=frzOffer(),have=frzHave(),y=addDays(today(),-1);if(!have)return;const use=L.slice(0,have).map(x=>x.s.id);change(()=>{S.frozen={...(S.frozen||{}),[y]:[...((S.frozen||{})[y]||[]),...use]}},"🧊 Frozen. Streak"+(use.length>1?"s":"")+" saved")},
  frzNo:()=>{lsSet(".frzNo",today());render()},
  vnRec:()=>vnStart(),vnX:()=>vnStop(false),
  chatEdit:id=>{const x=(CHAT[me]&&CHAT[me].m||[]).find(m=>m.id===id);if(!x||x.s)return;ui.reply=null;ui.chatEdit={id,x0:x.x};const i=document.getElementById("chatIn");if(i){i.value=x.x;chatGrow(i);i.focus()}const r=document.getElementById("chatRe");if(r)r.innerHTML=chatEditBar()},
  chatEditX:()=>{ui.chatEdit=null;const i=document.getElementById("chatIn");if(i)i.value="";const r=document.getElementById("chatRe");if(r)r.innerHTML=""},
});
Object.assign(FORMS,{
  dq:f=>{const a=String(f.a||"").trim().slice(0,400);if(!a)return;ui.dqEdit=false;change(()=>{const d={...(S.dq||{}),[today()]:a},keys=Object.keys(d).sort().slice(-120);S.dq=Object.fromEntries(keys.map(k=>[k,d[k]]))},"Answered")},
  bucket:f=>{const t=String(f.t||"").trim().slice(0,140);if(!t)return;change(()=>{S.bucket=[...(S.bucket||[]),{id:uid(),text:t,at:Date.now(),done:0}].slice(-200)},"Added to the bucket list")},
  cap:f=>{const text=String(f.text||"").trim().slice(0,4000),to=buddies[f.to]?f.to:buddyIds()[0];if(!text||!to||!f.open||f.open<=today())return toast("Pick a date after today");ui.capNew=false;
    change(()=>{S.caps=[...(S.caps||[]),{id:uid()+uid(),to,text,open:f.open,at:Date.now()}].slice(-50)},"Sealed until "+niceDate(f.open))},
});
setInterval(()=>{try{seasonCheck()}catch(e){}try{vnClean()}catch(e){}},6e4);setTimeout(()=>{try{seasonCheck()}catch(e){}},4e3);
