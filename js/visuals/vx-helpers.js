/* ---------- Visual upgrades (Dec 20): year galaxy, celebration moments, duo bond pond, living sky on Today, smoother motion.
   Everything here is drawn from what's already logged. Device-only switches (localStorage): .sky (live sky, default on),
   .celeb (celebrations, default on), .celebSeen (what this device already celebrated). Nothing new is stored in the cloud.
   Reduced motion: no spinning, no falling petals, no rain; scenes draw one still frame. ---------- */
const VX_CAT={study:"#ffd36b",gym:"#ff6b7d",sleep:"#9aa6ff",skill:"#5ff0b4",food:"#ffa25e",good:"#fff3d6",core:"#ffd9a8",dust:"#a9bbff",haze:"#c78bff"};
const VX_LBL={study:"Study",gym:"Workout",sleep:"Sleep",skill:"Skills",food:"Food"};
const vxWeak=()=>(navigator.hardwareConcurrency||4)<=2||matchMedia("(max-width:700px)").matches;
const vxRGB=h=>{h=String(h||"").trim().replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");const n=parseInt(h.slice(0,6),16);return isNaN(n)?[255,255,255]:[n>>16&255,n>>8&255,n&255]};
const vxA=(h,a)=>{const[r,g,b]=vxRGB(h);return `rgba(${r},${g},${b},${a})`};
const vxMix=(h1,h2,k)=>{const a=vxRGB(h1),b=vxRGB(h2);return "#"+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,"0")).join("")};
const vxVar=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const vxRand=sd=>{let s=sd;return ()=>(s=(s*16807)%2147483647)/2147483647};
const VX_SPR={};
function vxSprite(col,sz=64){const k=col+sz;if(VX_SPR[k])return VX_SPR[k];const c=document.createElement("canvas");c.width=c.height=sz;const x=c.getContext("2d"),g=x.createRadialGradient(sz/2,sz/2,0,sz/2,sz/2,sz/2);
  g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.1,vxA(col,1));g.addColorStop(.3,vxA(col,.32));g.addColorStop(.6,vxA(col,.08));g.addColorStop(1,vxA(col,0));x.fillStyle=g;x.fillRect(0,0,sz,sz);return VX_SPR[k]=c}
function vxSpikes(){if(VX_SPR.spk)return VX_SPR.spk;const sz=128,c=document.createElement("canvas");c.width=c.height=sz;const x=c.getContext("2d");x.translate(sz/2,sz/2);
  for(const [a,l] of [[0,1],[Math.PI/2,1],[Math.PI/4,.45],[-Math.PI/4,.45]]){x.save();x.rotate(a);const g=x.createLinearGradient(-sz/2*l,0,sz/2*l,0);g.addColorStop(0,"rgba(255,240,210,0)");g.addColorStop(.5,"rgba(255,248,232,.9)");g.addColorStop(1,"rgba(255,240,210,0)");x.fillStyle=g;x.fillRect(-sz/2*l,-.8,sz*l,1.6);x.restore()}
  return VX_SPR.spk=c}
