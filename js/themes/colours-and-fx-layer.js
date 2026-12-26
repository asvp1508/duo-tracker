/* Custom theme: you pick a background and two accents, the app works out every other colour (panels, lines, text, chart colours, warn/late). */
const hx=h=>{h=String(h||"").replace("#","");return /^[0-9a-f]{6}$/i.test(h)?[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)):null};
const toHex=a=>"#"+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,"0")).join("");
const mixC=(a,b,t)=>{const A=hx(a),B=hx(b);return A&&B?toHex(A.map((v,i)=>v+(B[i]-v)*t)):a};
const lum=h=>{const a=hx(h);if(!a)return 0;const c=a.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function customTheme(c){c=c||{};const bg=hx(c.bg)?c.bg:"#0b1220",acc=hx(c.acc)?c.acc:"#38bdf8",acc2=hx(c.acc2)?c.acc2:"#a78bfa",dark=lum(bg)<.2;
  const ink=dark?mixC("#f5f7fa",acc2,.06):mixC("#141821",acc2,.08),m=(t)=>mixC(bg,ink,t);
  return {name:"My theme",dark:dark?1:0,bg,panel:dark?m(.06):"#ffffff",panel2:dark?m(.1):m(.03),line:m(dark?.2:.16),ink,mute:mixC(ink,bg,dark?.38:.42),red:acc,blue:acc2,g1:mixC(acc2,bg,.25),hi:mixC(bg,acc2,dark?.18:.14),core:mixC(bg,acc2,dark?.24:.06),track:m(dark?.12:.1),sun1:mixC(acc,"#ffffff",.6),sun2:acc,hill:mixC(bg,acc2,.4),on:contrast(acc,"#ffffff")>=3?"#ffffff":"#0b0f14",ok:dark?"#4ade80":"#15803d",warn:dark?"#fbbf24":"#b45309",late:dark?"#fb7185":"#c81e3a"}}
const SWATCH=["#061626","#0f0f14","#1b1030","#0b1d13","#2a1018","#f4f1ea","#fdf2f8","#eef4ff","#2dd4bf","#38bdf8","#60a5fa","#a78bfa","#f472b6","#fb7185","#f97316","#facc15","#4ade80","#e8b545","#ffffff","#94a3b8"];
const themeOf=(k,cust)=>/^s-\d+$/.test(k||"")?seasonTheme(k):k==="custom"?customTheme(cust||(typeof S!=="undefined"&&S&&S.customTheme)||lsGetRaw("duoTracker.themeCustom")):THEMES[movedTheme(k)]||THEMES.ocean;
const movedTheme=k=>THEMES[k]?k:THEME_MOVED[k]||k;
/* The Showpiece collection and most of Living worlds were removed on Dec 21; anyone still on one of its themes gets the closest live-rendered one instead. */
const THEME_MOVED={nebula:"nursery",synth:"lattice",borealis:"aurora",cyber:"lattice",holo:"julia",chrome:"mercury",lava:"horizon",abyss:"reef",hanami:"earth",storm:"nursery",fireflies:"aurora",frost:"aurora",dunes:"earth",lamp:"mercury",lanterns:"lotus",
  /* the Elements collection, live for a few minutes on Dec 23 */
  eclipse:"horizon",thunder:"earth",himalaya:"earth",stardune:"earth",grove:"aurora",diya:"lotus",jelly:"reef",glacier:"geode",magma:"horizon",gilded:"mandala",
  /* two live gold themes, live for a few minutes the same night */
  goldpool:"liquid",dial:"srigold",
  /* Above the clouds and Solar flare, removed on Dec 26 */
  cloudsea:"earth",solar:"horizon"};
function lsGetRaw(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}
/* Moving backgrounds: one fixed layer behind everything (z-index -1). Rebuilt only when the effect changes, since applyTheme runs on every render.
   Code rain's random columns use a fixed seed so a re-render never reshuffles them. */
function fxLayer(fx){const H=document.documentElement;if(!document.body){if(fx)document.addEventListener("DOMContentLoaded",()=>fxLayer(fx),{once:true});return}
  let L=document.getElementById("fx");if((H.dataset.fx||"")===(fx||"")&&(!fx||L))return;
  H.classList.toggle("fx",!!fx);if(fx)H.dataset.fx=fx;else delete H.dataset.fx;glStop();
  if(!fx){if(L)L.remove();return}
  if(!L){L=document.createElement("div");L.id="fx";L.setAttribute("aria-hidden","true");document.body.prepend(L)}
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd();
  const many=(n,cls,f)=>Array.from({length:n},(_,i)=>`<i class="${cls}" style="${f(i)}"></i>`).join("");
  const M={
    code:()=>{const G="ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓ0123456789:=+*";return many(48,"col",i=>`left:${(i/48*100+R(-.8,.8)).toFixed(1)}%;--d:${R(5,13).toFixed(1)}s;font-size:${R(12,19).toFixed(0)}px;opacity:${R(.35,1).toFixed(2)};animation-delay:-${R(0,16).toFixed(1)}s`).replace(/<\/i>/g,()=>Array.from({length:Math.round(R(20,40))},()=>G[Math.floor(rnd()*G.length)]).join("")+"</i>")}};
  if(GLS[fx]){L.className="fx-gl fx-"+fx;L.innerHTML="";L.style.background=GLS[fx].bg;glStart(fx,L);return}
  L.style.background="";L.className="fx-"+fx;L.innerHTML=M[fx]?M[fx]():SACRED[fx]?sacredLayer(fx):""}
