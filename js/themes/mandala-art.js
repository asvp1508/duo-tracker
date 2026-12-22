/* Mandala collection art: each theme is two SVG drawings (a big outer one, a smaller inner one that turns the other way),
   built once from simple geometry. Lines use currentColor, so the CSS picks the colours (css/mandalas.css). */
const MA={P:(a,r)=>[500+r*Math.cos(a*Math.PI/180),500+r*Math.sin(a*Math.PI/180)].map(v=>v.toFixed(1)),
  svg:g=>`<svg viewBox="0 0 1000 1000" fill="none" stroke="currentColor" stroke-width="2">${g}</svg>`,
  c:(r,x=500,y=500,f)=>`<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="${r}"${f?' fill="currentColor"':""}/>`,
  l:(a,b)=>`<path d="M${a} L${b}"/>`,
  /* k pointed petals from radius r outwards, len long, w wide */
  petals:(r,len,w,k,off=0)=>{let g="";for(let i=0;i<k;i++)g+=`<path transform="rotate(${360/k*i+off} 500 500)" d="M500 ${500-r} q ${w} ${-len/2} 0 ${-len} q ${-w} ${len/2} 0 ${len}z"/>`;return g},
  dots:(r,k,s,off=0)=>{let g="";for(let i=0;i<k;i++)g+=MA.c(s,...MA.P(360/k*i+off,r));return g}};
/* The original Golden mandala: n petals per ring. */
function mandalaSvg(n,alt){let g=MA.petals(60,90,26,n)+MA.petals(150,120,34,n*2)+MA.petals(270,110,24,n*2)+MA.petals(380,90,18,n*3);
  for(const r of [55,150,270,380,470])g+=MA.c(r);return MA.svg(g+MA.dots(430,n*4,6,alt?4:0))}
/* Sri Yantra: nine interlocking triangles (four up, five down) in a circle, two lotus rings and the square gateway. */
function yantraSvg(){const R=220,tri=(base,apex)=>{const y=v=>500+v*R,w=Math.sqrt(Math.max(0,R*R-(base*R)**2));return `<path d="M${500-w} ${y(base)} L${500+w} ${y(base)} L500 ${y(apex)}z"/>`};
  let g=[[.82,-.95],[.55,-.7],[.36,-.47],[.2,-.28],[-.6,.97],[-.42,.72],[-.25,.5],[-.08,.32],[.04,.2]].map(([b,a])=>tri(b,a)).join("")+MA.c(5,500,500,1);
  g+=MA.c(R+8)+MA.petals(R+14,70,22,8,22.5)+MA.c(300)+MA.petals(306,80,16,16,11.25)+MA.c(392)+MA.c(404);
  for(const s of [430,450,470]){const q=s,gw=70;g+=`<path d="M${500-q} ${500-q}H${500-gw}v${-24}h${gw*2}v24H${500+q}V${500-gw}h24v${gw*2}h-24V${500+q}H${500+gw}v24h${-gw*2}v-24H${500-q}V${500+gw}h-24v${-gw*2}h24z"/>`}
  return MA.svg(g)}
/* Flower of life: nineteen overlapping circles in a hexagon, framed by a six-point star. */
function flowerSvg(inner){const R=inner?70:105;let g="";for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(Math.abs(i+j)<=2&&(!inner||Math.abs(i)+Math.abs(j)+Math.abs(i+j)<=2))g+=MA.c(R,500+R*(i+j/2),500+R*j*Math.sqrt(3)/2);
  g+=MA.c(inner?R*2:R*3)+MA.c(inner?R*2+8:R*3+12);if(!inner){const s=a=>MA.P(a,465).join(" ");g+=`<path d="M${s(-90)} L${s(30)} L${s(150)}z M${s(90)} L${s(210)} L${s(330)}z"/>`+MA.dots(405,36,7)}return MA.svg(g)}
/* Thousand-petal lotus: four rings of pointed petals, each petal with an inner vein. */
function lotusSvg(inner){let g="";for(const [r,len,w,k] of inner?[[30,80,30,8],[115,110,30,16]]:[[40,90,30,8],[120,130,40,16],[240,140,34,32],[370,110,20,64]])g+=MA.petals(r,len,w,k,k>8?180/k:0)+MA.petals(r+len*.18,len*.6,w*.4,k,k>8?180/k:0)+MA.c(r-4);
  return MA.svg(g+(inner?MA.dots(250,32,5):MA.c(484)+MA.dots(492,96,3)))}
/* Sun chariot wheel (Konark): beaded rim, eight broad spokes with medallions, sixteen fine ones, a flower hub. */
function chakraSvg(){let g=MA.c(440)+MA.c(418)+MA.c(398)+MA.dots(429,64,6)+MA.c(92)+MA.c(70)+MA.c(36)+MA.petals(36,52,14,16)+MA.c(8,500,500,1);
  for(let i=0;i<24;i++){const a=i*15;if(i%3===0){const o=3.2;g+=MA.l(MA.P(a-o,96),MA.P(a-o*.25,396))+MA.l(MA.P(a+o,96),MA.P(a+o*.25,396))+MA.c(30,...MA.P(a,250))+MA.c(16,...MA.P(a,250))}
    else g+=MA.l(MA.P(a,94),MA.P(a,398))+MA.c(9,...MA.P(a,250))}return MA.svg(g)}
/* Peacock feather (Krishna's): twelve feathers radiating, each with barbs and a coloured eye near the tip. */
function peacockSvg(inner){const n=inner?8:12,r0=inner?60:80,r1=inner?300:460,eye=inner?250:395;let g=MA.c(r0)+MA.c(r0-14);
  for(let i=0;i<n;i++){const a=360/n*i;g+=MA.l(MA.P(a,r0),MA.P(a,r1));for(let r=r0+30;r<eye-30;r+=inner?18:14)for(const s of [-1,1])g+=MA.l(MA.P(a,r),MA.P(a+s*(inner?9:6)*(1-(r-r0)/(eye*1.4)),r+40));
    const [x,y]=MA.P(a,eye);g+=`<g transform="rotate(${a+90} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${inner?26:38}" ry="${inner?36:54}"/><ellipse cx="${x}" cy="${y}" rx="${inner?17:26}" ry="${inner?24:37}" stroke="#16d6c0" stroke-width="3"/><ellipse cx="${x}" cy="${y+(inner?4:6)}" rx="${inner?8:13}" ry="${inner?11:18}" fill="#2a5cff" stroke="none"/></g>`}
  return MA.svg(g)}
/* Metatron's cube: thirteen circles and every line between their centres. */
function metatronSvg(inner){const d=inner?110:150,pts=[[500,500]];for(const k of [1,2])for(let i=0;i<6;i++)pts.push(MA.P(i*60+(inner?30:0),d*k));
  let g=pts.map(p=>MA.c(d/2,...p)).join("");for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)g+=MA.l(pts[i].join(" "),pts[j].join(" "));
  return MA.svg(g+(inner?"":MA.c(2*d+d/2+12)+MA.dots(2*d+d/2+40,24,6)))}
const SACRED={mandala:()=>[mandalaSvg(12,0),mandalaSvg(18,1)],yantra:()=>[yantraSvg(),lotusSvg(1)],flower:()=>[flowerSvg(),flowerSvg(1)],
  lotus:()=>[lotusSvg(),lotusSvg(1)],chakra:()=>[chakraSvg(),lotusSvg(1)],feather:()=>[peacockSvg(),peacockSvg(1)],metatron:()=>[metatronSvg(),metatronSvg(1)]};
const sacredLayer=k=>{const [a,b]=SACRED[k]();return `<b class="mglow"></b><b class="mand m1">${a.replace("<svg ",'<svg class="halo" ')}${a}</b><b class="mand m2">${b}</b>`};
