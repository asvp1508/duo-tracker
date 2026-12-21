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
const themeOf=(k,cust)=>/^s-\d+$/.test(k||"")?seasonTheme(k):k==="custom"?customTheme(cust||(typeof S!=="undefined"&&S&&S.customTheme)||lsGetRaw("duoTracker.themeCustom")):THEMES[k]||THEMES[THEME_MOVED[k]]||THEMES.ocean;
/* The Showpiece collection was removed on Dec 21; anyone still on one of its themes gets the closest live-rendered one instead. */
const THEME_MOVED={nebula:"nursery",synth:"lattice",borealis:"aurora",cyber:"lattice",holo:"julia",chrome:"mercury",lava:"solar",abyss:"reef",hanami:"cloudsea"};
function lsGetRaw(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}
/* Golden mandala art for the "mandala" background: n petals per ring, built once as SVG. */
function mandalaSvg(n,alt){let g="";const ring=(r,len,w,k)=>{for(let i=0;i<k;i++){const a=360/k*i;g+=`<path transform="rotate(${a} 500 500)" d="M500 ${500-r} q ${w} ${-len/2} 0 ${-len} q ${-w} ${len/2} 0 ${len}z"/>`}};
  ring(60,90,26,n);ring(150,120,34,n*2);ring(270,110,24,n*2);ring(380,90,18,n*3);
  for(const r of [55,150,270,380,470])g+=`<circle cx="500" cy="500" r="${r}"/>`;
  for(let i=0;i<n*4;i++){const a=(360/(n*4)*i+(alt?4:0))*Math.PI/180;g+=`<circle cx="${(500+430*Math.cos(a)).toFixed(1)}" cy="${(500+430*Math.sin(a)).toFixed(1)}" r="6"/>`}
  return `<svg viewBox="0 0 1000 1000" fill="none" stroke="currentColor" stroke-width="2">${g}</svg>`}
/* Moving backgrounds: one fixed layer behind everything (z-index -1). Rebuilt only when the effect changes, since applyTheme runs on every render.
   Random bits (stars, fireflies, lanterns) use a fixed seed so a re-render never reshuffles them. */
function fxLayer(fx){const H=document.documentElement;if(!document.body){if(fx)document.addEventListener("DOMContentLoaded",()=>fxLayer(fx),{once:true});return}
  let L=document.getElementById("fx");if((H.dataset.fx||"")===(fx||"")&&(!fx||L))return;
  H.classList.toggle("fx",!!fx);if(fx)H.dataset.fx=fx;else delete H.dataset.fx;glStop();
  if(!fx){if(L)L.remove();return}
  if(!L){L=document.createElement("div");L.id="fx";L.setAttribute("aria-hidden","true");document.body.prepend(L)}
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+(b-a)*rnd();
  const stars=(n,sz,cls)=>`<i class="stars ${cls}" style="width:${sz}px;height:${sz}px;box-shadow:${Array.from({length:n},()=>`${Math.round(R(0,2400))}px ${Math.round(R(0,2400))}px ${rnd()<.15?"#fff":"rgba(255,255,255,"+R(.35,.9).toFixed(2)+")"}`).join(",")}"></i>`;
  const sky=n=>`<div class="sky">${stars(n,1,"s1")}${stars(Math.round(n/3),2,"s2")}</div>`;
  const many=(n,cls,f)=>Array.from({length:n},(_,i)=>`<i class="${cls}" style="${f(i)}"></i>`).join("");
  const M={
    storm:()=>`<b class="blob k1"></b><b class="blob k2"></b><b class="blob k3"></b><b class="rain r1"></b><b class="rain r2"></b><b class="flash"></b><b class="bolt"></b>`,
    code:()=>{const G="ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓ0123456789:=+*";return many(48,"col",i=>`left:${(i/48*100+R(-.8,.8)).toFixed(1)}%;--d:${R(5,13).toFixed(1)}s;font-size:${R(12,19).toFixed(0)}px;opacity:${R(.35,1).toFixed(2)};animation-delay:-${R(0,16).toFixed(1)}s`).replace(/<\/i>/g,()=>Array.from({length:Math.round(R(20,40))},()=>G[Math.floor(rnd()*G.length)]).join("")+"</i>")},
    fireflies:()=>`<b class="glow"></b><b class="hills h1"></b><b class="hills h2"></b>`+many(42,"ff",()=>`left:${R(0,100).toFixed(1)}%;top:${R(15,95).toFixed(1)}%;--x:${R(-120,120).toFixed(0)}px;--y:${R(-90,90).toFixed(0)}px;--d:${R(8,18).toFixed(1)}s;--b:${R(1.6,4).toFixed(1)}s;--s:${R(2,5).toFixed(1)}px;animation-delay:-${R(0,18).toFixed(1)}s,-${R(0,4).toFixed(1)}s`),
    frost:()=>`<b class="moonlit"></b>${[[1,.55,26],[2,.85,17],[3,1,11]].map(([z,o,d])=>`<i class="snow z${z}" style="--d:${d}s;opacity:${o}"><i style="width:${z*2}px;height:${z*2}px;box-shadow:${Array.from({length:z===3?50:z===2?110:200},()=>{const x=Math.round(R(0,2400)),y=Math.round(R(0,1200));return `${x}px ${y}px #fff,${x}px ${y+1200}px #fff`}).join(",")}"></i></i>`).join("")}<b class="rime"></b>`,
    dunes:()=>`<b class="dsun"></b><b class="dune d1"></b><b class="dune d2"></b><b class="dune d3"></b><b class="heat"></b>`,
    lamp:()=>`<div class="goo">${many(10,"lb",i=>`left:${R(4,86).toFixed(0)}%;width:${R(60,180).toFixed(0)}px;height:${R(60,180).toFixed(0)}px;--d:${R(22,40).toFixed(1)}s;animation-delay:-${R(0,36).toFixed(1)}s`)}<b class="pool"></b><b class="cap"></b></div><b class="tint"></b>`,
    lanterns:()=>`<b class="horizon"></b>${sky(110)}`+many(24,"ln",()=>{const z=R(.4,1.2);return `left:${R(0,96).toFixed(1)}%;--z:${z.toFixed(2)};--d:${(34/z).toFixed(1)}s;--w:${R(-80,80).toFixed(0)}px;filter:blur(${z<.6?1.5:0}px);animation-delay:-${R(0,60).toFixed(1)}s`}),
    mandala:()=>`<b class="mglow"></b><b class="mand m1">${mandalaSvg(12,0)}</b><b class="mand m2">${mandalaSvg(18,1)}</b>`};
  if(GLS[fx]){L.className="fx-gl fx-"+fx;L.innerHTML="";L.style.background=GLS[fx].bg;glStart(fx,L);return}
  L.style.background="";L.className="fx-"+fx;L.innerHTML=(M[fx]||(()=>""))()}
