/* ---------- page scanner: which four edges are the page ----------
   Corners always go top left, top right, bottom right, bottom left, as parts of the photo's width and height (0 to 1). */
const SCN_FULL=()=>[[.03,.03],[.97,.03],[.97,.97],[.03,.97]];
/* how much of the way from p to q is a real edge with the bright side on the inside (0 to 1) */
function scnSide(s,p,q,l,slack=1.5){let n=0;const {gx,gy,w,h,lv}=s,K=26;
  for(let k=0;k<K;k++){const t=(k+.5)/K,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;let b=0;
    for(let o=-slack;o<=slack;o+=.75){const X=Math.round(x+l.nx*o),Y=Math.round(y+l.ny*o);if(X<1||Y<1||X>w-2||Y>h-2)continue;const v=gx[Y*w+X]*l.nx+gy[Y*w+X]*l.ny;if(v>b)b=v}
    n+=Math.min(1,b/lv)}
  return n/K}
/* Do both neighbours of a side run on past it? Then it isn't the page's edge but a ruled line or a box printed inside.
   And where the photo's border stands in for a side, its neighbours have to really reach that far. */
function scnPast(s,q,L){let m=0;L.forEach((l,i)=>{const run=(side,c,o)=>{if(side.b)return 0;const n=Math.hypot(c[0]-o[0],c[1]-o[1])||1,at=d=>[c[0]+(c[0]-o[0])/n*d,c[1]+(c[1]-o[1])/n*d];
    if(l.b)return 1-scnSide(s,at(-n*.08),at(-2),side);
    const z=at(Math.max(12,n*.1));return z[0]<2||z[1]<2||z[0]>s.w-3||z[1]>s.h-3?0:scnSide(s,at(4),z,side,3)};
  const a=run(L[(i+3)%4],q[i],q[(i+3)%4]),b=run(L[(i+1)%4],q[(i+1)%4],q[(i+2)%4]);m=Math.max(m,l.b?Math.max(a,b):(a+b)/2)});return m}
const scnArea=q=>Math.abs(q.reduce((a,p,i)=>{const n=q[(i+1)%4];return a+p[0]*n[1]-n[0]*p[1]},0))/2;
function scnConvex(q){return q.every((p,i)=>{const a=q[(i+1)%4],b=q[(i+2)%4];return (a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0])>0})}
/* the best page in a small picture (RGBA dots), or null */
function scnQuad(d,w,h){const s=scnSlope(scnGrey(d,w,h),w,h),L=scnLines(s);let best=null;
  /* the photo's own border stands in for one side of a page that runs out of the picture */
  const edge=[{a:0,nx:1,ny:0,r:1,b:1},{a:90,nx:0,ny:1,r:1,b:1},{a:180,nx:-1,ny:0,r:2-w,b:1},{a:270,nx:0,ny:-1,r:2-h,b:1}];
  for(const turn of [0,45]){ /* for each side: the 6 clearest lines, plus the 5 outermost (a lined page has dozens of clearer ones inside) */
    const G=[0,90,180,270].map((c,i)=>{const T=L.filter(l=>{const x=Math.abs(((l.a-c-turn)%360+540)%360-180);return x<=45});if(T.length>6){const far=l=>l.r-l.nx*w/2-l.ny*h/2;T.splice(6,99,...T.slice(6).sort((a,b)=>far(a)-far(b)).slice(0,5))}return turn?T:T.concat(edge[i])});
    for(const l of G[0])for(const r of G[2]){if(l.b&&r.b||Math.abs(((l.a-r.a)%360+360)%360-180)>40)continue;
      for(const t of G[1]){const tl=scnCross(l,t),tr=scnCross(t,r);if(!tl||!tr)continue;
        for(const b of G[3]){if((l.b||0)+(r.b||0)+(t.b||0)+(b.b||0)>1||Math.abs(((t.a-b.a)%360+360)%360-180)>40)continue;
          const br=scnCross(r,b),bl=scnCross(b,l);if(!br||!bl)continue;const q=[tl,tr,br,bl];
          if(q.some(p=>p[0]<-w*.04||p[1]<-h*.04||p[0]>w*1.04||p[1]>h*1.04)||!scnConvex(q))continue;
          const A=scnArea(q)/(w*h);if(A<.12)continue;const big=Math.pow(A,.3);if(best&&big<=best.v)continue;
          const S=[[tl,tr,t],[tr,br,r],[br,bl,b],[bl,tl,l]].map(([p,z,m])=>m.b?.55:scnSide(s,p,z,m)),lo=Math.min(...S);if(lo<.42)continue;
          let v=(lo+(S[0]+S[1]+S[2]+S[3])/4)/2*big;if(best&&v<=best.v)continue;v*=1-.6*Math.max(0,scnPast(s,q,[t,r,b,l])-.4);if(!best||v>best.v)best={v,q,on:lo,sides:[t,r,b,l]}}}}}
  if(!best||best.v<.4)return null;
  return {q:scnStart(best.q).map(p=>[p[0]/w,p[1]/h]),v:best.v}}
/* start from the corner nearest the top left */
function scnStart(q){let i=0;q.forEach((p,k)=>{if(p[0]+p[1]<q[i][0]+q[i][1])i=k});return q.map((_,k)=>q[(i+k)%4])}
/* a second, closer look: slide each side onto the exact edge in a bigger copy */
function scnTighten(Q,d,w,h,reach){const s=scnSlope(scnGrey(d,w,h),w,h),q=Q.map(p=>[p[0]*w,p[1]*h]),{gx,gy}=s;
  const L=q.map((p,i)=>{const z=q[(i+1)%4],len=Math.hypot(z[0]-p[0],z[1]-p[1])||1,nx=-(z[1]-p[1])/len,ny=(z[0]-p[0])/len;let P=[];
    for(let k=3;k<57;k++){const t=k/60,x=p[0]+(z[0]-p[0])*t,y=p[1]+(z[1]-p[1])*t;let b=s.lv*.5,at=null;
      for(let o=-reach;o<=reach;o+=.5){const X=Math.round(x+nx*o),Y=Math.round(y+ny*o);if(X<1||Y<1||X>w-2||Y>h-2)continue;const v=(gx[Y*w+X]*nx+gy[Y*w+X]*ny)*(1-Math.abs(o)/reach*.4);if(v>b){b=v;at=o}}
      if(at!=null)P.push([t,at])}
    let a=0,b=0;
    for(let r=0;r<4&&P.length>=12;r++){const n=P.length,mt=P.reduce((c,e)=>c+e[0],0)/n,mo=P.reduce((c,e)=>c+e[1],0)/n,vv=P.reduce((c,e)=>c+(e[0]-mt)**2,0);b=P.reduce((c,e)=>c+(e[0]-mt)*(e[1]-mo),0)/vv;a=mo-b*mt;
      const er=P.map(e=>Math.abs(e[1]-a-b*e[0])).sort((c,e)=>c-e)[n>>1];P=P.filter(e=>Math.abs(e[1]-a-b*e[0])<=Math.max(1,er*2.5))}
    const p2=[p[0]+nx*a,p[1]+ny*a],z2=[z[0]+nx*(a+b),z[1]+ny*(a+b)],l2=Math.hypot(z2[0]-p2[0],z2[1]-p2[1])||1,mx=-(z2[1]-p2[1])/l2,my=(z2[0]-p2[0])/l2;
    return {nx:mx,ny:my,r:p2[0]*mx+p2[1]*my}});
  const out=L.map((l,i)=>scnCross(L[(i+3)%4],l));
  return out.some((p,i)=>!p||Math.hypot(p[0]-q[i][0],p[1]-q[i][1])>reach*3)||!scnConvex(out)?Q:out.map(p=>[p[0]/w,p[1]/h])}
