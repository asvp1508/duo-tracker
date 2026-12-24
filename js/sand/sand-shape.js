/* The inside of the glass, and how high sand stands in it. The glass is the same curve top and bottom: SAND_R[i] is its inner radius at
   height i/128 above or below the neck. It comes from art/sand/profile.py, the script that also makes the glass in the pictures. */
const SAND_R=[.0240,.0243,.0250,.0262,.0279,.0302,.0330,.0365,.0406,.0453,.0506,.0565,.0629,.0699,.0773,.0853,.0937,.1026,.1117,.1211,.1307,.1405,.1505,.1608,.1712,.1818,.1925,.2033,.2139,.2244,.2347,.2447,.2545,.2640,.2734,.2827,.2918,.3007,.3095,.3181,.3264,.3345,.3423,.3498,.3570,.3640,.3706,.3771,.3834,.3894,.3953,.4010,.4065,.4118,.4169,.4217,.4263,.4307,.4348,.4386,.4422,.4456,.4488,.4519,.4548,.4575,.4601,.4626,.4649,.4671,.4691,.4708,.4724,.4737,.4748,.4757,.4763,.4767,.4769,.4770,.4769,.4767,.4764,.4760,.4755,.4749,.4743,.4737,.4730,.4722,.4714,.4705,.4695,.4684,.4671,.4658,.4643,.4627,.4609,.4590,.4570,.4549,.4526,.4503,.4478,.4451,.4424,.4395,.4364,.4331,.4296,.4259,.4219,.4177,.4132,.4083,.4031,.3974,.3911,.3841,.3761,.3668,.3555,.3418,.3246,.3020,.2667,.1932,.0000];
const SAND_SLOPE=.36,SAND_HOLLOW=.58,SAND_ALL=.265,SAND_BED=.036; /* how steep the pile and the hollow up top are, how much sand a whole day is, and the
   bed the pile starts on: the brass seat hides the lowest part of the glass, so without it the first hours would be out of sight */
const sandR=z=>{const v=Math.min(128,Math.abs(z)*128),i=Math.min(127,v|0);return SAND_R[i]+(SAND_R[i+1]-SAND_R[i])*(v-i)};
/* The two numbers the shader needs at each height: the radius, and the distance along the curve from the neck. */
const sandGlass=()=>{let d=0;return Float32Array.from({length:258},(_,i)=>{const k=i>>1;if(i&1)return d*.25;if(k)d+=Math.hypot(1/128,SAND_R[k]-SAND_R[k-1]);return SAND_R[k]*2})};
/* Volume of sand under a cone-shaped top: down=true is the pile (its tip at height h), otherwise the sand still up top (h = its lowest point). */
function sandVolume(h,down,slope){const N=64,Z=128;let v=0;for(let j=0;j<Z;j++){const z=(j+.5)/Z,R=sandR(z);
    /* at height z the sand fills a disc (pile) or a ring (top) */
    if(down){const r=Math.min(R,Math.max(0,(h+z)/slope));v+=Math.PI*r*r/Z}
    else{const r=Math.max(0,(z-h)/slope);if(r<R)v+=Math.PI*(R*R-r*r)/Z}}return v}
function sandSolve(want,down,slope){let a=down?-1:-.6,b=down?.3:1;for(let i=0;i<26;i++){const m=(a+b)/2;if(sandVolume(m,down,slope)<want)a=m;else b=m}return (a+b)/2}
/* Pile tip height for 257 even steps of the day, and the way back: which moment a given height belongs to. */
let sandHs=null;
const sandHeights=()=>sandHs||(sandHs=Float32Array.from({length:257},(_,i)=>sandSolve(SAND_BED+SAND_ALL*i/256,true,SAND_SLOPE)));
const sandTip=f=>{const H=sandHeights(),v=Math.max(0,Math.min(1,f))*256,i=Math.min(255,v|0);return H[i]+(H[i+1]-H[i])*(v-i)};
/* The top starts flat, and a hollow opens over the neck as sand leaves. */
const sandTop=f=>{const s=SAND_HOLLOW*Math.min(1,Math.max(.02,f/.07));return {h:sandSolve(SAND_ALL*Math.max(0,1-f),false,s),s}};
/* A strip of colours by pile height: pixel i covers tip heights from -1 to 0. The fourth number holds which run it is. */
function sandStrip(D,n=2048){const px=new Uint8Array(n*4);let r=0;const H=sandHeights();let i=0;
  for(let x=0;x<n;x++){const h=-1+(x+.5)/n;while(i<255&&H[i+1]<h)i++;const f=(i+Math.max(0,Math.min(1,(h-H[i])/Math.max(1e-6,H[i+1]-H[i]))))/256*D.span;
    while(r<D.runs.length-1&&D.runs[r].b<=f)r++;const c=sandCol(D.runs[r].k);for(let k=0;k<3;k++)px[x*4+k]=Math.round(255*Math.sqrt(c[k]));px[x*4+3]=Math.min(255,r)}
  return px}
