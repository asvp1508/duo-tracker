/* ---------- wiring ---------- */
{const _st=V.stats;V.stats=()=>{const h=_st();return peek?h:h.replace(/(<section class="card wide wrapban">[\s\S]*?<\/section>)/,m=>m+insightCard())+distrCard()}}
{const _td=V.todo;V.todo=()=>(peek?"":hwCard())+_td()}
{const _se=V.settings;V.settings=()=>_se()+`<section class="card wide"><h2>Study focus</h2><div class="row" style="gap:10px"><span class="grow"><b>Phone-down mode</b><br><span class="mute">Counts every time you leave the app during a study session, on this device. Focus sounds are on the focus screen.</span></span><button role="switch" aria-checked="${pdOn()}" class="${pdOn()?"go":""}" data-act="pdToggle">${pdOn()?"On":"Off"}</button></div></section>`}
Object.assign(ACT,{
  cardGo:sid=>{const ids=cardsDue(sid||"").sort(()=>Math.random()-.5).map(c=>c.id);if(!ids.length)return;ui.review={ids,i:0,flip:false,sid};render()},
  cardFlip:()=>{if(!ui.review)return;ui.review.flip=!ui.review.flip;render()},
  cardStop:()=>{ui.review=null;render()},
  cardGrade:k=>{const R=ui.review;if(!R)return;const c=(S.cards||[]).find(x=>x.id===R.ids[R.i]);if(!c)return;const g=+k;
    c.box=g===0?0:g===1?c.box:Math.min(5,c.box+(g-1));c.due=addDays(today(),CARD_GAP[c.box]);c.n=(c.n||0)+1;S.cardLog={...(S.cardLog||{}),[today()]:((S.cardLog||{})[today()]||0)+1};
    if(g===0)R.ids.push(c.id);R.i++;R.flip=false;if(R.i>=R.ids.length){ui.review=null;toast("Deck done. +"+Math.min(R.ids.length,CARD_XP_CAP)+" XP")}save();render()},
  cardAdd:sid=>{ui.cardAdd=sid==="__close"?null:sid;render();setTimeout(()=>document.querySelector('form[data-form="cards"] input[name="q"]')?.focus(),30)},
  cardDel:id=>change(()=>{S.cards=(S.cards||[]).filter(c=>c.id!==id)},"Card deleted"),
  cardAll:()=>{ui.cardAll=true;render()},
  distr:()=>distrSheet(),
  pdToggle:()=>{lsSet(".pdown",!pdOn());render()},
});
Object.assign(FORMS,{
  cards:f=>{const sid=subj(f.sid)?f.sid:"",L=[];if(String(f.q||"").trim()&&String(f.a||"").trim())L.push([f.q,f.a]);
    String(f.bulk||"").split(/\n/).forEach(l=>{const m=l.split(/\s*::\s*|\t/);if(m.length>=2&&m[0].trim()&&m.slice(1).join(" ").trim())L.push([m[0],m.slice(1).join(" ")])});
    if(!L.length){toast("Write a front and a back");return}
    change(()=>{S.cards=[...(S.cards||[]),...L.map(([q,a])=>({id:uid(),sid,q:String(q).trim().slice(0,300),a:String(a).trim().slice(0,500),box:0,due:today(),n:0,at:Date.now()}))].slice(-2000)},`Added ${L.length} card${L.length>1?"s":""}`);
    setTimeout(()=>document.querySelector('form[data-form="cards"] input[name="q"]')?.focus(),30)},
});
