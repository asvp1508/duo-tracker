/* ---------- digital closet: dressing for the weather ----------
   Uses the forecast the morning brief already gets (WX in morning-brief.js; .tm is tomorrow). Warmth is a simple score: each
   kind has a number (kinds.js), and a day needs a total. 1.5 is a tee, shorts and sneakers, 9 is a sweater, jeans, coat and boots. */
const clDayNow=()=>ui.clDay||(new Date().getHours()>=18?"tm":"td");
const clDate=()=>clDayNow()==="tm"?addDays(today(),1):today();
const clC=(v,u)=>u==="°F"?(v-32)/1.8:v;
function clSky(){const w=WX&&(clDayNow()==="tm"?WX.tm:WX);if(!w||typeof w.hi!=="number")return null;const u=WX.u;
  return {hi:w.hi,lo:w.lo,u,code:w.code,rain:+w.rain||0,c:clC(w.hi*.6+w.lo*.4,u),snow:[71,73,75,77,85,86].includes(w.code)}}
const clNeed=c=>Math.max(1.2,Math.min(9.5,8.2-.3*c));
const clWet=w=>!!w&&(w.rain>=50||w.snow);
/* one honest line about how a set of clothes fits the day */
function clVerdict(ids,w){const L=ids.map(clItem).filter(Boolean),sum=L.reduce((a,x)=>a+clKind(x)[2],0),out=[];if(!w)return "";
  const d=sum-clNeed(w.c),layer=L.find(x=>clSlot(x)==="layer");
  out.push(d<-1.6?"You'd probably be cold in this.":d<-.7?"A little light for the day.":d>1.8?"Warm for the day.":layer&&w.c>=11?`Warm enough, and the ${clKind(layer)[0].toLowerCase()} comes off if it heats up.`:"Right for the temperature.");
  if(clWet(w))out.push(L.some(x=>x.k==="boots")?(w.snow?"Boots for the snow.":"Boots for the rain."):w.snow?"Snow is likely, so watch your shoes.":"Rain is likely, so take an umbrella.");
  return out.join(" ")}
function clSkyBar(){const w=clSky(),d=clDayNow(),b=(k,t)=>`<button type="button" class="${d===k?"on":""}" data-act="clDay" data-id="${k}" aria-pressed="${d===k}">${t}</button>`,c=w&&(WXC[w.code]||["🌡️",""]);
  return `<div class="clsky"><div class="fchips">${b("td","Today")}${b("tm","Tomorrow")}</div>${w?`<span class="clwx"><span aria-hidden="true">${c[0]}</span><b>${w.hi}° / ${w.lo}°</b><small>${w.rain>=30?`${w.rain}% chance of ${w.snow?"snow":"rain"}`:esc(c[1])}</small></span>`
    :lsGet(".wx.at",null)?`<span class="mute">Getting the weather…</span>`:`<button type="button" class="mini" data-act="wxAdd">☀️ Add weather</button>`}</div>`}
