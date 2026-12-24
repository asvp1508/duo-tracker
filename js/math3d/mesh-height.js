/* See the math, step 4a: the surface for z = f(x, y). The scene is a box from -1 to 1. Returns points, normals, triangles and
   how scene numbers map back to real ones: x = u*R, z = z0 + w/k. T is how tall the box is. */
function m3Height(f,R,N){
  const g=(u,v)=>f(u*R,v*R,0),n1=N+1,val=new Float64Array(n1*n1),U=new Float32Array(n1*n1),V=new Float32Array(n1*n1);
  for(let j=0,i=0;j<=N;j++)for(let a=0;a<=N;a++,i++){U[i]=a/N*2-1;V[i]=j/N*2-1;val[i]=g(U[i],V[i])}
  /* where the function stops existing (the rim of sqrt(4-x²-y²)), move the last points right onto the edge */
  const raw=val.slice(),near=[1,-1,n1,-n1,n1+1,n1-1,-n1+1,-n1-1];
  for(let i=0;i<raw.length;i++)if(!Number.isFinite(raw[i]))for(const d of near){const o=i+d;if(o<0||o>=raw.length||Math.abs(o%n1-i%n1)>1||!Number.isFinite(raw[o]))continue;
    let a=0,b=1;const du=U[i],dv=V[i],ou=o%n1/N*2-1,ov=(o/n1|0)/N*2-1;for(let k=0;k<18;k++){const m=(a+b)/2;Number.isFinite(g(ou+(du-ou)*m,ov+(dv-ov)*m))?a=m:b=m}
    U[i]=ou+(du-ou)*a;V[i]=ov+(dv-ov)*a;val[i]=g(U[i],V[i]);break}
  const all=[...val].filter(Number.isFinite).sort((a,b)=>a-b);if(!all.length)throw Error("There's nothing to draw here. Try a bigger view");
  /* a spike to infinity shouldn't flatten everything else, so very tall tips are cut off */
  let lo=all[0],hi=all[all.length-1];const q=t=>all[Math.floor(t*(all.length-1))],a=q(.03),b=q(.97),cut=hi-lo>4*(b-a)&&b>a;if(cut){const m=(b-a)*.6;lo=Math.max(lo,a-m);hi=Math.min(hi,b+m)}
  const half=(hi-lo)/2,flat=half<1e-9*Math.max(1,Math.abs(hi)),z0=(lo+hi)/2,T=flat?.5:Math.min(.8,Math.max(.42,half/R)),k=flat?1/R:T/half;
  const P=new Float32Array(n1*n1*3),Q=new Float32Array(n1*n1*3),h=1e-4;
  for(let i=0;i<val.length;i++){const u=U[i],v=V[i],c=val[i];P.set([u,v,Number.isFinite(c)?(c-z0)*k:0],i*3);
    const slope=(du,dv)=>{const p=g(u+du,v+dv),m=g(u-du,v-dv),P1=Number.isFinite(p),M1=Number.isFinite(m);return (P1&&M1?(p-m)/2:P1?p-c:M1?c-m:0)/h*k};
    const sx=slope(h,0),sy=slope(0,h),l=Math.hypot(sx,sy,1)||1;Q.set([-sx/l,-sy/l,1/l],i*3)}
  const I=[],top=T*1.0001,ok=(...t)=>{let up=0,dn=0,out=0;for(const i of t){if(!Number.isFinite(val[i]))return;const w=P[i*3+2];if(w>top){up++;out++}else if(w<-top){dn++;out++}}if(up&&dn||out===3)return;I.push(...t)};
  for(let j=0;j<N;j++)for(let a=0;a<N;a++){const i=j*n1+a;if(Math.abs(val[i]-val[i+n1+1])<=Math.abs(val[i+1]-val[i+n1])){ok(i,i+1,i+n1+1);ok(i,i+n1+1,i+n1)}else{ok(i,i+1,i+n1);ok(i+1,i+n1+1,i+n1)}}
  return {P,N:Q,I:new Uint32Array(I),R,T,k,z0,solid:false}}
