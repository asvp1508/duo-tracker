function kqChariot(){const sn=kqSeason(),H=kqHorses(),t=today(),ids=[me,...buddyIds().slice(0,1)];
  const mom=ids.reduce((a,id)=>{const K=id===me?kqOf(S):kqOf(buddies[id]);return a+[0,1,2].filter(i=>K.n[addDays(t,-i)]).length},0)/(3*ids.length);
  const WK=kqIsWk(t),N=WK?7:18,pos=WK?kqWD(t):sn.day,flags=WK?Object.keys(kqOf(S).boss).filter(w=>w>=KQ_WSTART).length:Object.keys(kqOf(S).boss).filter(w=>w>=kqWeekOf(sn.start)&&w<=addDays(sn.start,18)).length;
  const tx=40+(pos-1)/(N-1)*550,x=40+Math.max(6,tx-294),speed=mom>=.66?"fast":mom>=.33?"trot":"walk";
  const hp=[[100,92],[162,88],[224,92],[132,116],[194,116]];
  return `<div class="kqscene ${speed}" role="img" aria-label="Your chariot on day ${pos} of ${N}. ${KQ_H.map(([k,l])=>l+" "+H[k].st).join(", ")}.">
  <svg viewBox="0 0 640 210" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="kqSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sun1);stop-opacity:.28"/><stop offset="1" style="stop-color:var(--sun1);stop-opacity:0"/></linearGradient></defs>
   <rect width="640" height="160" fill="url(#kqSky)"/><circle cx="560" cy="56" r="26" style="fill:var(--sun1)" opacity=".55"/>
   <path d="M0 120 Q120 96 240 112 T480 104 T640 110 V160 H0z" style="fill:var(--line)" opacity=".7"/>
   <rect y="158" width="640" height="52" style="fill:var(--panel2)"/><path d="M0 158H640" style="stroke:var(--line)" stroke-width="2"/>
   ${[...Array(N)].map((_,i)=>{const px=40+i/(N-1)*550;return `<g class="kqtick${i+1<pos?" past":i+1===pos?" now":""}"><path d="M${px} 176v${WK||i%6===0?14:8}"/>${WK?`<text x="${px}" y="202">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</text>`:i%6===0||i===17?`<text x="${px}" y="202">${i+1}</text>`:""}</g>`}).join("")}
   <g class="kqdust">${[0,1,2,3,4].map(i=>`<circle cx="${x-10-i*14}" cy="${152-i%2*4}" r="${5-i*.6}"/>`).join("")}</g>
   <g transform="translate(${x-40} 0)"><g class="kqhorses">${KQ_H.map(([k,l],i)=>{const [hx,hy]=hp[i],st=H[k].st;return `<g class="kqhorse ${st} h${i}" transform="translate(${hx} ${hy}) scale(1.25)"><g class="kqhg">${KQ_HORSE}</g></g>`}).join("")}</g>
    <path d="M60 136L120 128" class="kqpole"/>
    <g class="kqcar"><path d="M10 104h52l-6 34H16z" class="kqbody"/><path d="M12 104c4-10 12-16 22-16" class="kqrim"/>
     <path d="M24 104V48" class="kqmast"/>${[...Array(Math.min(flags,6))].map((_,i)=>`<path d="M24 ${50+i*9}l${18-i}  4-${18-i} 4" class="kqflag f${i%3}"/>`).join("")}${flags?"":`<path d="M24 50l16 4-16 4" class="kqflag f0" opacity=".35"/>`}
     <g class="kqwheel" transform="translate(36 140)"><circle r="20"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M0 0L${(20*Math.cos(i*Math.PI/4)).toFixed(1)} ${(20*Math.sin(i*Math.PI/4)).toFixed(1)}"/>`).join("")}<circle r="4" class="hub"/></g></g></g>
  </svg></div><div class="kqlegend">${KQ_H.map(([k,l])=>{const h=H[k];return `<span class="${h.st}"><i></i><b>${l}</b><small>${h.st==="wild"?"wild":h.who.length?h.who.map(id=>id===me?"you":esc(firstName(id))).join(" + "):"no rider"}</small></span>`}).join("")}</div>`}
