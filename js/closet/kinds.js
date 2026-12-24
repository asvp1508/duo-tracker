/* ---------- digital closet: kinds of clothes and colors ----------
   A kind says which part of an outfit it is (slot), how warm it is (w), and how dressed up (f: 0 sporty, 1 everyday,
   2 smart). One tap on a kind is all you tell the app; the color is read from the picture. */
const CL_KINDS={
  tee:["T-shirt","top",1,0],tank:["Tank top","top",.6,0],polo:["Polo","top",1.1,1],shirt:["Shirt","top",1.3,1.5],sweater:["Sweater","top",2.8,1],kurta:["Kurta","top",1.2,2],
  hoodie:["Hoodie","layer",2,0],jacket:["Jacket","layer",3,1],blazer:["Blazer","layer",2.2,2],coat:["Coat","layer",4.6,1],
  jeans:["Jeans","bottom",1.5,1],pants:["Pants","bottom",1.3,1.5],joggers:["Joggers","bottom",1.4,0],shorts:["Shorts","bottom",0,0],skirt:["Skirt","bottom",.4,1],
  dress:["Dress","one",1.8,1.5],
  sneakers:["Sneakers","feet",.5,.5],boots:["Boots","feet",1,1],smart:["Dress shoes","feet",.5,2],sandals:["Sandals","feet",0,.5],
  hat:["Hat","extra",.3,.5],beanie:["Beanie","extra",.7,.5],scarf:["Scarf","extra",.8,1],bag:["Bag","extra",0,1]};
const CL_SLOTS=[["top","Tops"],["layer","Hoodies and jackets"],["bottom","Bottoms"],["one","Dresses"],["feet","Shoes"],["extra","Extras"]];
const clKind=x=>CL_KINDS[x.k]||CL_KINDS.tee,clSlot=x=>clKind(x)[1];
const clName=x=>x.n||((x.c&&x.c[0]?clColor(x.c[0])+" ":"")+clKind(x)[0].toLowerCase()).replace(/^./,m=>m.toUpperCase());

function clHsl(hex){const v=parseInt(hex.slice(1),16),r=(v>>16)/255,g=(v>>8&255)/255,b=(v&255)/255,a=Math.max(r,g,b),i=Math.min(r,g,b),d=a-i,l=(a+i)/2;
  const h=!d?0:a===r?((g-b)/d+6)%6:a===g?(b-r)/d+2:(r-g)/d+4;return {h:h*60,s:d,l}}/* s is plain chroma, so near-black and near-white read as gray */
function clColor(hex){const {h,s,l}=clHsl(hex);
  if(l<.13)return "black";if(s<.09)return l>.8?"white":l>.3?"gray":"black";if(l>.84&&s<.16)return h>25&&h<75?"cream":"white";
  if(h>=195&&h<255&&l<.3)return "navy";if(h>=18&&h<60&&s<.32)return l>.55?"beige":"brown";if(h>=18&&h<45&&s<.42&&l>=.4)return "tan";if(h>=18&&h<45&&l<.4)return "brown";
  if(h>=60&&h<100&&l<.42)return "olive";if((h<14||h>=340)&&l<.3)return "maroon";
  if(h<14||h>=345)return l>.68?"pink":"red";if(h<40)return "orange";if(h<68)return "yellow";if(h<165)return "green";if(h<192)return "teal";if(h<255)return "blue";if(h<292)return "purple";return "pink"}
/* goes with anything: blacks, whites, grays, beiges, and denim-like dark blues */
const clNeutral=hex=>/^(black|white|gray|cream|navy|beige|brown|tan)$/.test(clColor(hex))||(c=>c.h>195&&c.h<240&&c.s<.3)(clHsl(hex));

/* the one or two main colors of a cut-out: pixels are dropped into coarse buckets, the fullest wins, and a second one
   counts when it covers a fifth of the piece and looks different */
function clMainColors(px,mask){const B={};let n=0;
  for(let i=0;i<mask.length;i+=3){if(mask[i]<200)continue;const j=i*4,r=px[j],g=px[j+1],b=px[j+2],k=(r>>5)<<6|(g>>5)<<3|b>>5,o=B[k]||(B[k]=[0,0,0,0]);o[0]++;o[1]+=r;o[2]+=g;o[3]+=b;n++}
  const L=Object.values(B).map(([c,r,g,b])=>({c,r:r/c,g:g/c,b:b/c})).sort((a,b)=>b.c-a.c),G=[];
  L.forEach(x=>{const g=G.find(y=>Math.hypot(y.r-x.r,y.g-x.g,y.b-x.b)<58);if(g){const t=g.c+x.c;["r","g","b"].forEach(k=>{g[k]=(g[k]*g.c+x[k]*x.c)/t});g.c=t}else G.push({...x})});
  G.sort((a,b)=>b.c-a.c);const hex=x=>"#"+[x.r,x.g,x.b].map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");
  return G.slice(0,2).filter((x,i)=>!i||x.c>n*.2).map(hex)}
