/* ---------- page scanner: from a tilted photo to a flat page ---------- */
/* the 3x3 map that puts the corners of a W by H box onto four points (top left, top right, bottom right, bottom left) */
function scnMap(q,W,H){const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx=x0-x1+x2-x3,dy=y0-y1+y2-y3,a=x1-x2,b=x3-x2,c=y1-y2,d=y3-y2,z=a*d-b*c||1e-9,g=(dx*d-b*dy)/z,h=(a*dy-dx*c)/z;
  return [(x1-x0+g*x1)/W,(x3-x0+h*x3)/H,x0,(y1-y0+g*y1)/W,(y3-y0+h*y3)/H,y0,g/W,h/H,1]}
/* The page's real width against its height. A tilted page looks squashed; this undoes it, taking the zoom of a normal phone
   camera. W and H are the photo's size. */
function scnRatio(q,W,H){const f=Math.max(W,H)*.8,[m1,m2,m4,m3]=q.map(p=>[p[0]-W/2,p[1]-H/2,1]);
  const x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],c=x(m1,m4);
  const k2=dot(c,m3)/dot(x(m2,m4),m3),k3=dot(c,m2)/dot(x(m3,m4),m2),len=(k,m)=>Math.hypot((k*m[0]-m1[0])/f,(k*m[1]-m1[1])/f,k-1);
  let r=len(k2,m2)/len(k3,m3);if(!(r>.15&&r<7))r=1;
  /* close to US Letter? Then it is Letter. */
  for(const l of [8.5/11,11/8.5])if(Math.abs(Math.log(r/l))<.085)r=l;
  return r}
const SCN_LONG=2200;
function scnSize(q,W,H){const r=scnRatio(q,W,H),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),long=Math.min(SCN_LONG,Math.max(d(q[0],q[1]),d(q[1],q[2]),d(q[2],q[3]),d(q[3],q[0]),600));
  return r>1?[Math.round(long),Math.round(long/r)]:[Math.round(long*r),Math.round(long)]}
/* src: ImageData of the photo, q: corners in its dots. Gives back the flat page as ImageData. */
function scnFlat(src,q,ow,oh){const M=scnMap(q,ow,oh),D=src.data,W=src.width,H=src.height,out=new ImageData(ow,oh),O=out.data;let o=0;
  for(let y=0;y<oh;y++){let u=M[1]*(y+.5)+M[2]+M[0]*.5,v=M[4]*(y+.5)+M[5]+M[3]*.5,w=M[7]*(y+.5)+1+M[6]*.5;
    for(let x=0;x<ow;x++,o+=4,u+=M[0],v+=M[3],w+=M[6]){let X=u/w-.5,Y=v/w-.5;
      if(X<0)X=0;else if(X>W-1.001)X=W-1.001;if(Y<0)Y=0;else if(Y>H-1.001)Y=H-1.001;
      const x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0,i=(y0*W+x0)*4,j=i+W*4,a=(1-fx)*(1-fy),b=fx*(1-fy),c=(1-fx)*fy,d=fx*fy;
      O[o]=D[i]*a+D[i+4]*b+D[j]*c+D[j+4]*d;O[o+1]=D[i+1]*a+D[i+5]*b+D[j+1]*c+D[j+5]*d;O[o+2]=D[i+2]*a+D[i+6]*b+D[j+2]*c+D[j+6]*d;O[o+3]=255}}
  return out}
