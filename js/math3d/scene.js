/* See the math: keeps the shape, camera, stretch and slice together. s.set({...}) changes something, s.step(dt) moves and paints. */
const M3_FOV=.52,m3Nice=v=>{const e=10**Math.floor(Math.log10(v)),m=v/e;return (m<1.5?1:m<3.5?2:m<7.5?5:10)*e};
function m3Scene(K){
  const pic=m3Picture(K),s={eq:null,p:[],spin:"",R:0,S:[1,1,1],cut:null,yaw:.7,pitch:.42,zoom:1,vy:0,vp:0,auto:!reduce,free:{x:0,y:0,w:1,h:1}};
  let M=null,F=null,fit=null,shader=null,shade=0,dirty=true,field=true,pop=1,soft=null,look=null;
  const clampS=v=>Math.max(.25,Math.min(3,v));
  /* new surface. rough = while a slider is moving */
  s.build=rough=>{const e=s.eq;F=m3Zero(e,s.p,s.spin);
    if(e.kind==="height"){fit={R:5,closed:false};M=m3Height((x,y)=>e.f(x,y,0,s.p),s.R||5,rough?90:220)}
    else{fit=s.R&&fit&&rough?fit:m3Fit(F);M=m3Solid(F,s.R||fit.R,rough?44:88);M.solid=true}
    s.view=M.R;let lo=9,hi=-9,ext=0;for(let i=0;i<M.P.length;i+=3){const z=Math.max(-M.T,Math.min(M.T,M.P[i+2]));if(z<lo)lo=z;if(z>hi)hi=z;ext=Math.max(ext,Math.abs(M.P[i]),Math.abs(M.P[i+1]))}
    if(!M.I.length)throw Error("Nothing to draw in this view. Try a bigger one");
    M.lo=lo;M.hi=hi;M.ext=Math.min(1,ext);M.C=[0,0,-M.z0*M.k];pic.shape(M);shade=0;soft=rough?null:m3Shade(M,lo-.05);field=dirty=true};
  s.touch=()=>{dirty=field=true};s.pop=()=>{pop=reduce?1:0};
  const zs=()=>[M.lo,M.hi].map(z=>(z-M.C[2])*s.S[2]+M.C[2]);
  /* the slice in real numbers, for the label and slider */
  s.cutRange=()=>{const a=s.cut.ax,[lo,hi]=a===2?zs():[-M.ext*s.S[a],M.ext*s.S[a]];return [lo,hi]};
  s.cutAt=()=>{const [lo,hi]=s.cutRange(),a=s.cut.ax,w=lo+(hi-lo)*s.cut.t;return {w,v:a===2?M.z0+w/M.k:w*M.R}};
  const slice=()=>{const a=s.cut.ax,[b,c]=[[1,2],[0,2],[0,1]][a],w=s.cutAt().w,half=[1,1,M.T],n=200,D=new Float32Array(n*n),q=[0,0,0],h=1e-4;
    q[a]=(w-M.C[a])/s.S[a]+M.C[a];const G=()=>F(q[0]*M.R,q[1]*M.R,M.z0+q[2]/M.k);
    const solid=M.solid&&(fit.closed||!!s.spin),out=solid&&F(M.R*.999,M.R*.998,M.R*.997)<0?-1:1;
    for(let j=0,i=0;j<n;j++)for(let k=0;k<n;k++,i++){const u=((k+.5)/n*2-1)*half[b],v=((j+.5)/n*2-1)*half[c];q[b]=u;q[c]=v;const f=G();q[b]=u+h;const fu=(G()-f)/h/s.S[b];q[b]=u;q[c]=v+h;const fv=(G()-f)/h/s.S[c];
      const d=f/(Math.hypot(fu,fv)||1e-9);D[i]=Number.isFinite(d)?Math.max(-1,Math.min(1,d*out)):1}
    pic.cutField(n,D);const at=(u,v)=>{const p=[0,0,0];p[a]=w;p[b]=(u*half[b]-M.C[b])*s.S[b]+M.C[b];p[c]=(v*half[c]-M.C[c])*s.S[c]+M.C[c];return p};
    const sg=s.cut.flip?-1:1,N=[0,0,0];N[a]=sg;look={cut:[...N,w*sg],quad:[at(-1,-1),at(1,-1),at(1,1),at(-1,1)],solid}};
  s.tips=()=>{const z=zs(),o=Math.max(z[0],Math.min(z[1],M.C[2]));return {o:[0,0,o],x:[M.ext*s.S[0]+.2,0,o],y:[0,M.ext*s.S[1]+.2,o],z:[0,0,z[1]+.2]}};
  /* pull a stretch handle: pixels moved along the arrow become stretch */
  s.pull=(i,dx,dy)=>{const T=s.tips(),k="xyz"[i],a=s.screen(T[k]),t=[...T[k]];t[i]+=.1;const b=s.screen(t),vx=(b[0]-a[0])*10,vy=(b[1]-a[1])*10,l=Math.max(900,vx*vx+vy*vy);s.S[i]=clampS(s.S[i]+(dx*vx+dy*vy)/l/(i===2?Math.max(.3,M.hi-M.C[2]):M.ext));s.touch()};
  s.nudge=(i,d)=>{s.S[i]=clampS(s.S[i]+d);s.touch()};
  let cam=null;s.screen=p=>{const c=cam.at(p),r=K.cv.getBoundingClientRect();return [(c[0]/c[3]*.5+.5)*r.width,(.5-c[1]/c[3]*.5)*r.height,c[2]/c[3]]};
  s.step=dt=>{if(!M)return false;
    if(soft){const t=performance.now();while(performance.now()-t<7){const r=soft.next();if(r.done){pic.shaded(r.value);soft=null;dirty=true;break}}}
    else if(shade<1){shade=Math.min(1,shade+dt*3);dirty=true}
    if(pop<1){pop=Math.min(1,pop+dt*1.8);dirty=true}
    if(s.auto){s.yaw+=dt*.16;dirty=true}
    if(!s.held&&Math.abs(s.vy)+Math.abs(s.vp)>.01){s.yaw+=s.vy*dt;s.pitch+=s.vp*dt;const f=Math.exp(-dt*3.2);s.vy*=f;s.vp*=f;dirty=true}
    if(!dirty)return false;dirty=false;s.pitch=Math.max(-1.3,Math.min(1.5,s.pitch));
    if(s.cut&&field){slice();field=false}
    const W=K.cv.width,H=K.cv.height,asp=W/H,z=zs(),e=1-(1-pop)**3,S=s.S.map((v,i)=>v*(i===2?.05+.95*e:.75+.25*e)),mid=[(s.free.x+s.free.w/2)*2-1,1-(s.free.y+s.free.h/2)*2];
    const wide=M.ext*Math.max(s.S[0],s.S[1]),rad=Math.max(wide*1.32,(z[1]-z[0])*.62+.25,.6),far=rad/(Math.tan(M3_FOV/2)*Math.min(s.free.h,asp*s.free.w))*1.12/s.zoom+rad*.3;
    cam=m3Camera({yaw:s.yaw,pitch:s.pitch,far,to:[0,0,(z[0]+z[1])/2],asp,fov:M3_FOV,mid});
    const T=s.tips(),step=m3Nice(M.R/5),d=devicePixelRatio>1?1.6:1.2,w=2*d,neg=(t,i)=>t.map((v,j)=>j===i?-v:v),L=[[neg(T.x,0),T.x,[1,.45,.42,.75],w],[neg(T.y,1),T.y,[.4,.9,.55,.75],w],[[0,0,z[0]-.05],T.z,[.45,.7,1,.75],w]];
    if(s.cut&&look)look.quad.forEach((p,i)=>L.push([p,look.quad[(i+1)%4],[.7,.87,1,.35],1.4*d]));
    pic.draw({cam,mid,S,C:M.C,grid:[M.R/step,M.R/step,1/M.k/m3Nice(2*M.T/M.k/10)],solid:M.solid,shade,floor:z[0]-.05,wide:Math.max(2.6,wide*2.6),cut:s.cut&&look&&look.cut,cutQuad:s.cut&&look&&look.quad,cutSolid:look&&look.solid,tint:[.95,.42,.14],lines:L});return true};
  return s}
