/* The weight in Blast: pills that fall, stack, get grabbed and thrown. A pill is two round ends held a fixed distance apart, so every push at
   one end turns it. Once everything lies still, nothing runs. */
function pit(host,W,H){const L=[];let still=0,drag=null;
  const mid=p=>[(p.ax+p.bx)/2,(p.ay+p.by)/2],paint=p=>{const [x,y]=mid(p);p.el.style.transform=`translate3d(${x-p.w/2}px,${y-p.h/2}px,0) rotate(${Math.atan2(p.by-p.ay,p.bx-p.ax)}rad)`};
  const wake=()=>still=0,step=h=>{for(const p of L){/* pills want to lie the right way up, so the words stay readable */
      const a=Math.atan2(p.by-p.ay,p.bx-p.ax),k=Math.max(-.5,Math.min(.5,a))*p.len*(Math.abs(a)>1.2?.012:.004),nx=-Math.sin(a)*k,ny=Math.cos(a)*k;p.ax-=nx;p.ay+=ny;p.bx+=nx;p.by-=ny}
    for(const p of L)for(const e of ["a","b"])for(const q of ["x","y"]){const n=e+q,o="o"+n,s=p[n];p[n]+=(s-p[o])*.992+(q==="y"?2100*h*h:0);p[o]=s}
    if(drag?.on){const p=drag.p,k=drag.k,x=p.ax+(p.bx-p.ax)*k,y=p.ay+(p.by-p.ay)*k,dx=(drag.x-x)*.22,dy=(drag.y-y)*.22;p.ax+=dx*(1.3-k);p.bx+=dx*(.3+k);p.ay+=dy*(1.3-k);p.by+=dy*(.3+k)}
    for(let n=0;n<7;n++){for(const p of L){const dx=p.bx-p.ax,dy=p.by-p.ay,d=Math.hypot(dx,dy)||1,f=(d-p.len)/d/2;p.ax+=dx*f;p.ay+=dy*f;p.bx-=dx*f;p.by-=dy*f;
        for(const e of ["a","b"]){const x=e+"x",y=e+"y";if(p[y]>H-p.r){p[y]=H-p.r;p["o"+x]+=(p[x]-p["o"+x])*.12}if(p[x]<p.r)p[x]=p.r;if(p[x]>W-p.r)p[x]=W-p.r}}
      for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)hit(L[i],L[j])}};
  /* the nearest points of two pills' middle lines: closer than their two radii means they touch */
  const hit=(p,q)=>{const ux=p.bx-p.ax,uy=p.by-p.ay,vx=q.bx-q.ax,vy=q.by-q.ay,wx=p.ax-q.ax,wy=p.ay-q.ay,a=ux*ux+uy*uy,e=vx*vx+vy*vy,f=vx*wx+vy*wy,c=ux*wx+uy*wy,b=ux*vx+uy*vy,m=a*e-b*b,C=x=>Math.max(0,Math.min(1,x));
    let s=m>1e-3*a*e?C((b*f-c*e)/m):.5,t=(b*s+f)/e;if(t<0||t>1){t=C(t);s=C((b*t-c)/a)}const x=wx+ux*s-vx*t,y=wy+uy*s-vy*t,d=Math.hypot(x,y)||.01,o=p.r+q.r-d;if(o<=0)return;const i=1-s,j=1-t,g=o*.8/(i*i+s*s+j*j+t*t)/d,X=x*g,Y=y*g;
    p.ax+=X*i;p.ay+=Y*i;p.bx+=X*s;p.by+=Y*s;q.ax-=X*j;q.ay-=Y*j;q.bx-=X*t;q.by-=Y*t};
  return{L,wake,
    add(el,x,y,a=0){const w=el.offsetWidth,h=el.offsetHeight,r=h/2,len=Math.max(1,w-h),c=Math.cos(a)*len/2,s=Math.sin(a)*len/2,p={el,w,h,r,len,ax:x-c,ay:y-s,bx:x+c,by:y+s};for(const n of ["ax","ay","bx","by"])p["o"+n]=p[n];L.push(p);paint(p);wake()},
    /* the words' real typeface arrived: every pill gets its true width */
    fit(){for(const p of L){p.w=p.el.offsetWidth;p.h=p.el.offsetHeight;p.r=p.h/2;p.len=Math.max(1,p.w-p.h)}wake()},
    take(el){const i=L.findIndex(p=>p.el===el);if(i>=0)L.splice(i,1);wake()},
    boom(x,y,f){for(const p of L){const [X,Y]=mid(p),dx=X-x,dy=Y-y,d=Math.hypot(dx,dy)||1,k=f*Math.max(0,1-d/520);for(const e of ["a","b"]){p["o"+e+"x"]-=dx/d*k*(e==="a"?1.2:.8);p["o"+e+"y"]-=dy/d*k-k*.6}}wake()},
    grab(el,x,y){const p=L.find(p=>p.el===el);if(!p)return;const dx=p.bx-p.ax,dy=p.by-p.ay;drag={p,x,y,sx:x,sy:y,k:Math.max(0,Math.min(1,((x-p.ax)*dx+(y-p.ay)*dy)/(p.len*p.len)))}},
    move(x,y){if(!drag)return false;drag.x=x;drag.y=y;if(!drag.on&&Math.hypot(x-drag.sx,y-drag.sy)>9)drag.on=true;wake();return !!drag.on},drop(){const on=!!drag?.on;drag=null;return on},
    size(w,h){W=w;H=h;wake()},
    frame(dt){if(still>40)return;const was=L.map(mid);for(let i=0;i<3;i++)step(dt/3);let m=0;L.forEach((p,i)=>{const q=mid(p);m=Math.max(m,Math.hypot(q[0]-was[i][0],q[1]-was[i][1]));paint(p)});still=m<.12&&!drag?still+1:0}}}
