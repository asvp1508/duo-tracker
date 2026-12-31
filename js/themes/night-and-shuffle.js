/* ---------- night theme ----------
   Per device (.night = {on, k}): from 10 PM until your day starts, the app switches to a darker theme. */
const nightPref=()=>{const p=Object.assign({on:false,k:"night"},lsGet(".night",{}));p.k=movedTheme(p.k);return p};
function nightNow(){const p=nightPref();if(!p.on)return false;const h=new Date().getHours();return h>=22||h<Math.max(5,dayStartH())}
/* Surprise me: S.shuffle picks a pool; the theme changes every 30 minutes. The pick comes from the clock (30-minute slot + S.shuffleOff), so every device shows the same theme, nothing is written to the cloud each time, and it never repeats twice in a row. */
const SHUFFLE_MS=30*6e4;
const SHUFFLE_POOLS={moving:["Every moving theme",T=>!!T.fx],living:["Mandalas",T=>T.row===2],infinity:["Infinity",T=>T.row===3],odyssey:["Odyssey",T=>T.row===4],krishna:["Krishna",T=>T.row===7],studio:["Studio",T=>T.row===6],gold:["Gold",T=>!!T.gold],all:["Every theme",()=>true]};
/* "show" and "elements" were pools of removed collections: they carry on as Odyssey. */
const shuffleKey=()=>S.shuffle==="show"||S.shuffle==="elements"?"odyssey":S.shuffle;
const shufflePool=()=>{const P=SHUFFLE_POOLS[shuffleKey()];return P?Object.keys(THEMES).filter(k=>P[1](THEMES[k])):[]};
const shuffleSlot=()=>Math.floor(Date.now()/SHUFFLE_MS)+(S.shuffleOff||0);
function shufflePick(slot){const ks=shufflePool(),n=ks.length;if(!n)return null;slot=slot==null?shuffleSlot():slot;
  /* Walk a shuffled order of the pool, a new order each round; the first of a round is never the last of the round before. */
  const perm=c=>{let x=(c*2654435761+12345)>>>0;const r=()=>(x=(Math.imul(x,1103515245)+12345)>>>0)/4294967296,o=ks.map((_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o};
  const c=Math.floor(slot/n),o=perm(c);if(n>2&&o[0]===perm(c-1)[n-1])[o[0],o[1]]=[o[1],o[0]];return ks[o[((slot%n)+n)%n]]}
const themeNow=()=>{if(lwOn())return lwTheme();const p=nightPref();if(nightNow()&&(THEMES[p.k]||p.k==="custom"))return p.k;return (S.shuffle&&shufflePick())||S.theme||"ocean"};
setInterval(()=>{try{if(me&&!peek&&S.shuffle&&!ui.themeDraft){const k=themeNow();if(k!==localStorage.getItem("duoTracker.theme"))applyTheme(k);const c=document.querySelector(".shuf");if(c)c.outerHTML=shuffleCard()}}catch(e){}},2e4);
{let was=null;setInterval(()=>{const n=nightNow();if(was!==null&&n!==was&&me)render();was=n},6e4)}
