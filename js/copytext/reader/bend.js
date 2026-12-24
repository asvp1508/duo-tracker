/* ---------- copy text: lines that bend ----------
   Near the fold of an open book, lines curve. A straight box around one is too tall and the letters come out squashed.
   This finds the curve and gives back a slimmer box plus how far its middle bulges, as a part of its height. */
export function straighten({q,P}){const wx=q[1][0]-q[0][0],wy=q[1][1]-q[0][1],w=Math.hypot(wx,wy),h=Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]),flat={q,bend:0},K=16;
  if(w<h*5)return flat;const ux=wx/w,uy=wy/w,T=Array(K).fill(1/0),B=Array(K).fill(-1/0);
  for(const p of P){const x=p[0]-q[0][0],y=p[1]-q[0][1],k=Math.min(K-1,Math.max(0,(x*ux+y*uy)/w*K|0)),v=y*ux-x*uy;if(v<T[k])T[k]=v;if(v>B[k])B[k]=v}
  /* the middle of the line in each of 16 steps, fitted with a tilt and a bulge */
  const S=[];for(let k=1;k<K-1;k++)if(B[k]>T[k]){const u=(k+.5)/K;S.push({u,m:(T[k]+B[k])/2,f:4*u*(1-u),t:B[k]-T[k]})}
  if(S.length<10)return flat;const avg=f=>S.reduce((a,s)=>a+f(s),0)/S.length,af=avg(s=>s.f),am=avg(s=>s.m),au=avg(s=>s.u);
  const bulge=avg(s=>(s.f-af)*(s.m-am))/avg(s=>(s.f-af)**2),tilt=avg(s=>(s.u-au)*(s.m-am))/avg(s=>(s.u-au)**2),thick=S.map(s=>s.t).sort((a,b)=>a-b)[S.length>>1];
  if(Math.abs(bulge)<thick*.12||Math.abs(bulge)>h)return flat;
  const grow=thick*.45,H=thick+grow*2,mid=u=>am-bulge*af+tilt*(u-au),at=(u,v)=>[q[0][0]+ux*w*u-uy*v,q[0][1]+uy*w*u+ux*v];
  return {q:[at(0,mid(0)-H/2),at(1,mid(1)-H/2),at(1,mid(1)+H/2),at(0,mid(0)+H/2)],bend:bulge/H}}
