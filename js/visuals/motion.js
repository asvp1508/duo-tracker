/* ===== 5. Motion: tabs slide in from the side you tapped toward, hero numbers count from their old value, the XP bar glides,
   "+N XP" floats up from a side quest you tick, and cards further down rise in as you scroll to them. ===== */
let vxPrevTab=tab;
function vxNums(){const m=document.getElementById("main");if(!m||tab!=="today")return null;return {chips:[...m.querySelectorAll(".hero .chip b")].map(b=>b.textContent),xp:(m.querySelector(".q-lv .num")||{}).textContent,bar:(m.querySelector(".q-lv .q-bar i")||{style:{}}).style.width}}
function vxTween(el,from,to){if(reduce||!el||from===to)return;const fa=from.match(/-?\d+(\.\d+)?/g),ta=to.match(/-?\d+(\.\d+)?/g);if(!fa||!ta||fa.length!==ta.length)return;const t0=performance.now();
  const step=now=>{const k=Math.min(1,(now-t0)/650),e=1-Math.pow(1-k,3);let i=0;el.textContent=to.replace(/-?\d+(\.\d+)?/g,n=>{const a=parseFloat(fa[i++]),v=a+(parseFloat(n)-a)*e,dp=(n.split(".")[1]||"").length;return dp?v.toFixed(dp):String(Math.round(v))});if(k<1)requestAnimationFrame(step);else el.textContent=to};requestAnimationFrame(step);el.classList.remove("vx-bump");void el.offsetWidth;el.classList.add("vx-bump")}
function vxReveal(m){if(reduce||!("IntersectionObserver" in window))return;const cards=[...m.querySelectorAll(":scope>.card,:scope>section,.q-grid .card,.dash .card")].filter(c=>c.getBoundingClientRect().top>innerHeight+20);if(!cards.length)return;
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("vx-in");io.unobserve(x.target)}}),{rootMargin:"0px 0px -6% 0px"});cards.forEach(c=>{c.classList.add("vx-rv");io.observe(c)})}
{const _render=render;render=function(){
  const before=vxNums(),from=TABS.findIndex(x=>x[0]===vxPrevTab),to=TABS.findIndex(x=>x[0]===tab),moved=vxPrevTab!==tab;
  const m=document.getElementById("main");if(m&&moved)m.style.setProperty("--tdx",(reduce?0:(to>=from?28:-28))+"px");
  _render.apply(this,arguments);vxPrevTab=tab;
  if(!me||peek)return;
  try{if(tab==="today"){startSky();if(before&&!moved){const after=vxNums(),bs=[...m.querySelectorAll(".hero .chip b")];before.chips.forEach((v,i)=>bs[i]&&vxTween(bs[i],v,after.chips[i]));vxTween(m.querySelector(".q-lv .num"),before.xp||"",after.xp||"");
      const bar=m.querySelector(".q-lv .q-bar i");if(bar&&before.bar&&before.bar!==after.bar&&!reduce){bar.style.transition="none";bar.style.width=before.bar;void bar.offsetWidth;bar.style.transition="width .8s cubic-bezier(.2,.8,.2,1)";bar.style.width=after.bar}}}}catch(e){}
  try{if(tab==="duo")startPond()}catch(e){}
  if(moved&&m){try{vxReveal(m)}catch(e){}try{m.querySelectorAll(".hero .chip b,.q-lv .num,.mtop b").forEach(el=>{const txt=el.textContent;vxTween(el,txt.replace(/\d+(\.\d+)?/g,n=>n.includes(".")?(0).toFixed(n.split(".")[1].length):"0"),txt)})}catch(e){}}
  clearTimeout(render.vx);render.vx=setTimeout(()=>{try{celebCheck()}catch(e){}},600)}}
document.addEventListener("click",e=>{const r=e.target.closest&&e.target.closest(".q-row[data-act]");if(!r||r.classList.contains("done")||reduce||peek)return;
  const xp=(r.querySelector(".q-xp")||{}).textContent,rc=r.getBoundingClientRect(),act=r.dataset.act,id=r.dataset.id||"";if(!xp)return;
  setTimeout(()=>{const n=document.querySelector(`.q-row[data-act="${act}"]${id?`[data-id="${CSS.escape(id)}"]`:""}`);if(n&&!n.classList.contains("done")&&act!=="water")return;
    const f=document.createElement("div");f.className="vx-xp";f.textContent=xp;f.style.left=(rc.right-70)+"px";f.style.top=(rc.top+rc.height/2-12)+"px";document.body.appendChild(f);setTimeout(()=>f.remove(),1300)},30)},true);
{const _st=V.stats;V.stats=()=>{const h=_st();return peek?h:gxBanner()+h}}
{const _duo=V.duo;V.duo=()=>{const h=_duo();return peek||!buddyIds().length?h:pondCard()+h}}
{const _set=V.settings;V.settings=()=>_set().replace(/(<section class="card"><h2>Home page<\/h2>[\s\S]*?)(<\/section>)/,(m,a,b)=>a+`<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px"><button data-act="skyTog" aria-pressed="${lsGet(".sky",1)!==0}">${lsGet(".sky",1)!==0?"Live sky on Today: on":"Live sky on Today: off"}</button><button data-act="celebTog" aria-pressed="${lsGet(".celeb",1)!==0}">${lsGet(".celeb",1)!==0?"Celebrations: on":"Celebrations: off"}</button><button data-act="celebTry">Preview a celebration</button></div><p class="mute" style="font-size:13px;margin:8px 0 0">The live sky adds stars at night and your weather, in your theme's colours (add weather on Today for rain, snow and clouds). Celebrations play when you level up, reach a goal or hit a streak milestone. Just this device.</p>`+b)}
Object.assign(ACT,{galaxy:()=>galaxyOpen(),skyTog:()=>{lsSet(".sky",lsGet(".sky",1)===0?1:0);render()},celebTog:()=>{lsSet(".celeb",lsGet(".celeb",1)===0?1:0);render()},
  celebTry:()=>{const L=lvOf(xpTotal(S)).n;celebrate({k:"lv",n:L})}});
