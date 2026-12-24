/* See the math, step 4b: the surface for any equation in x, y and z. F is 0 on the shape and changes sign across it.
   Looks for sign changes on a grid ("surface nets"), then slides every point onto the exact surface. */
function m3Solid(F,R,N){
  const G=(a,b,c)=>F(a*R,b*R,c*R),L=1.03,n1=N+1,n2=n1*n1,val=new Float64Array(n1*n2),X=Array.from({length:n1},(_,i)=>(i/N*2-1)*L),cell=2*L/N;
  for(let k=0,i=0;k<=N;k++)for(let j=0;j<=N;j++)for(let a=0;a<=N;a++,i++)val[i]=G(X[a],X[j],X[k]);
  const at=new Int32Array(n1*n2).fill(-1),P=[],Q=[],C=[0,1,n1,n1+1,n2,n2+1,n2+n1,n2+n1+1],E=[];
  for(let a=0;a<8;a++)for(const b of [1,2,4])if(!(a&b))E.push([a,a|b]);
  const v=new Float64Array(8);let h=1e-4;
  for(let k=0;k<N;k++)for(let j=0;j<N;j++)for(let a=0;a<N;a++){
    const i=k*n2+j*n1+a;let neg=0,sum=0;for(let c=0;c<8;c++){const t=v[c]=val[i+C[c]];if(t<0)neg++;sum+=Math.abs(t)}
    if(!neg||neg===8||!Number.isFinite(sum))continue;
    let x=0,y=0,z=0,n=0;for(const [p,q] of E)if(v[p]<0!==v[q]<0){const t=v[p]/(v[p]-v[q]);x+=(p&1)+t*((q&1)-(p&1));y+=(p>>1&1)+t*((q>>1&1)-(p>>1&1));z+=(p>>2)+t*((q>>2)-(p>>2));n++}
    x=X[a]+x/n*cell;y=X[j]+y/n*cell;z=X[k]+z/n*cell;const sx=x,sy=y,sz=z;
    let gx,gy,gz,l,f;const grad=()=>{f=G(x,y,z);gx=(G(x+h,y,z)-G(x-h,y,z))/(2*h);gy=(G(x,y+h,z)-G(x,y-h,z))/(2*h);gz=(G(x,y,z+h)-G(x,y,z-h))/(2*h);l=Math.hypot(gx,gy,gz)};
    grad();for(let s=0;s<9&&l>0&&Math.abs(f/l)>1e-6;s++){const m=Math.max(-cell,Math.min(cell,f/l))/l;x-=gx*m;y-=gy*m;z-=gz*m;grad()}
    /* a jump (like 1/x at 0) also changes sign but never reaches 0: not part of the shape */
    if(!(Math.abs(f)<=.08*sum/8))continue;
    if(Math.hypot(x-sx,y-sy,z-sz)>1.8*cell)continue;
    /* where the equation is almost flat (the heart at z = 0) feel for the slope a little further out */
    if(l*cell<.2*sum/8){h=cell/2;grad();h=1e-4}
    if(!(l>1e-9)){gx=0;gy=0;gz=1;l=1}
    at[i]=P.length/3;P.push(x,y,z);Q.push(gx/l,gy/l,gz/l)}
  const I=[],quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;flip?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)};
  for(let k=1;k<N;k++)for(let j=1;j<N;j++)for(let a=1;a<N;a++){const i=k*n2+j*n1+a,s=val[i]<0;
    if(s!==val[i+1]<0)quad(at[i-n1-n2],at[i-n2],at[i-n1],at[i],!s);
    if(s!==val[i+n1]<0)quad(at[i-1-n2],at[i-n2],at[i-1],at[i],s);
    if(s!==val[i+n2]<0)quad(at[i-1-n1],at[i-n1],at[i-1],at[i],!s)}
  return {P:new Float32Array(P),N:new Float32Array(Q),I:new Uint32Array(I),R,T:1,k:1/R,z0:0}}
/* How far out to look: the smallest view that holds the whole shape, or 5 each way if it goes on forever. */
function m3Fit(F){
  const look=R=>{const N=26,s=[];let edge=false;const c=2*R/N;let ex=0;
    const V=new Float64Array(27**3);for(let k=0,i=0;k<=N;k++)for(let j=0;j<=N;j++)for(let a=0;a<=N;a++,i++)V[i]=F(a*c-R+1e-7,j*c-R+2e-7,k*c-R+3e-7);
    for(let k=0,i=0;k<=N;k++)for(let j=0;j<=N;j++)for(let a=0;a<=N;a++,i++)for(const [o,on] of [[1,a<N],[27,j<N],[729,k<N]])if(on&&Number.isFinite(V[i])&&Number.isFinite(V[i+o])&&V[i]<0!==V[i+o]<0){
      const m=Math.max(Math.abs(a*c-R),Math.abs(j*c-R),Math.abs(k*c-R));ex=Math.max(ex,m+c);if([a,j,k].some(t=>t<=0||t>=N))edge=true}
    return {any:ex>0,edge,ex}};
  const tries=[1,1.6,2.5,4,6.5,10,16,26,42].map(R=>({R,...look(R)}));
  const whole=tries.find((t,i)=>t.any&&!t.edge&&(!tries[i+1]||!tries[i+1].edge));
  if(whole){const R=whole.ex*1.04;return {R:R>3?Math.ceil(R*2)/2:Math.ceil(R*10)/10,closed:true}}
  const open=tries.find(t=>t.any);return {R:open&&open.R>6?open.R*1.6:5,closed:false}}
