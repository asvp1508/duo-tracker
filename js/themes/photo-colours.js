/* ---------- colours from a photo ----------
   Finds the main colours in a picture's pixels and turns them into {bg, acc, acc2} sets for customTheme. Works in OKLCH
   (lightness, colourfulness, hue angle), where equal steps look equal, so a colour can be made light enough to read
   without its hue drifting. Runs on the device; nothing is sent anywhere. */
const okLin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
const okGam=v=>255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055);
function okFrom(r,g,b){r=okLin(r);g=okLin(g);b=okLin(b);
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
/* A colour too strong for the screen loses strength until it fits; its hue and lightness stay. */
function okHex(L,C,h){for(;;C*=.94){const a=C*Math.cos(h),b=C*Math.sin(h),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  const o=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
  if(C<.004||o.every(v=>v>=-.001&&v<=1.001))return toHex(o.map(v=>okGam(Math.max(0,v))))}}
const hueGap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
/* The strongest hues in the picture, most noticeable first: {L, C, h, w}. Greys are left out. */
function photoHues(px){const N=36,B=Array.from({length:N},()=>[0,0,0,0]);let n=0;
  for(let i=0;i<px.length;i+=4){n++;const [L,a,b]=okFrom(px[i],px[i+1],px[i+2]),C=Math.hypot(a,b);if(C<.035||L<.12)continue;
    const k=Math.floor((Math.atan2(b,a)/(2*Math.PI)+1)*N)%N,w=C*C*Math.min(1,L/.45);B[k][0]+=w;B[k][1]+=w*L;B[k][2]+=w*a;B[k][3]+=w*b}
  const sm=B.map((x,i)=>x[0]+.6*(B[(i+1)%N][0]+B[(i+N-1)%N][0])),out=[];
  sm.map((w,i)=>[w,i]).sort((a,b)=>b[0]-a[0]).forEach(([w,i])=>{const x=B[i];if(!x[0]||w/n<2e-5||out.length>=5)return;
    const a=x[2]/x[0],b=x[3]/x[0],h=Math.atan2(b,a);if(out.every(o=>hueGap(o.h,h)>.5))out.push({L:x[1]/x[0],C:Math.hypot(a,b),h,w})});
  return out.filter(o=>o.w>out[0].w*.02)}
/* The tint of the picture's darker half, for the page background. */
function photoShade(px){const A=[];for(let i=0;i<px.length;i+=4)A.push(okFrom(px[i],px[i+1],px[i+2]));A.sort((x,y)=>x[0]-y[0]);
  const D=A.slice(0,Math.ceil(A.length/2)),a=D.reduce((s,x)=>s+x[1],0)/D.length,b=D.reduce((s,x)=>s+x[2],0)/D.length;return {C:Math.hypot(a,b),h:Math.atan2(b,a)}}
/* Up to four sets, the closest to the photo first. */
function photoMixes(px){const H=photoHues(px),sh=photoShade(px),fit=(v,a,b)=>Math.max(a,Math.min(b,v));
  const bg=(C,h)=>okHex(.19,fit(C*.7,0,.05),h),acc=o=>okHex(fit(o.L,.74,.86),fit(o.C*1.1,.09,.19),o.h),soft=o=>okHex(.88,Math.min(o.C,.06),o.h);
  if(!H.length)return [{bg:bg(sh.C,sh.h),acc:"#e4e7ec",acc2:okHex(.72,Math.min(sh.C,.03),sh.h)}];
  /* The second colour is one that clearly differs from the first (an orange flower's teal leaves, not its yellow edge), if there is one. */
  const p=H[0],far=H.slice(1).find(o=>hueGap(o.h,p.h)>1),[q,r]=far?[far,...H.slice(1).filter(o=>o!==far)]:H.slice(1),M=[{bg:bg(sh.C,sh.h),acc:acc(p),acc2:q?acc(q):soft(p)}];
  if(q)M.push({bg:bg(q.C,q.h),acc:acc(q),acc2:acc(p)});
  if(r)M.push({bg:bg(p.C,p.h),acc:acc(r),acc2:acc(p)});
  M.push({bg:bg(p.C,p.h),acc:acc(p),acc2:soft(p)});return M.slice(0,4)}
