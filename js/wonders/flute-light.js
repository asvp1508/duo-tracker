/* Krishna's flute: everything that comes off your finger. Ribbon points are kept per stroke and re-sent each frame (a few hundred numbers).
   Sparks and feathers are sent once, when they're born; the graphics chip works out where they are from their age, so thousands cost nothing. */
const FL_LIFE=3.4,FL_SPK=8,FL_FEA=8;
function fluteLight(K,few){
  const gl=K.gl,NS=few?3000:9000,NF=40,MAXP=2600,rib=K.buf((MAXP*2+4)*5*4),spk=K.buf(new Float32Array(NS*FL_SPK).fill(-99)),fea=K.buf(new Float32Array(NF*FL_FEA).fill(-99)),rows=16,gd=[];
  for(let i=0;i<=rows;i++)gd.push(-.5,i/rows,.5,i/rows);const mesh=K.buf(new Float32Array(gd),gl.STATIC_DRAW),R=new Float32Array((MAXP*2+4)*5),one=new Float32Array(8);
  const L={strokes:[],si:0,fi:0,count:0,alive:[],
    /* cur, side, the point before and the point after all come from the same list, shifted */
    vRib:K.vao([{buf:rib,stride:5,attrs:[[0,4,10],[1,1,14],[2,4,0],[3,4,20]]}]),vSpk:K.vao([{buf:spk,stride:8,attrs:[[0,4,0],[1,4,4]]}]),
    vFea:K.vao([{buf:mesh,stride:2,attrs:[[0,2,0]]},{buf:fea,stride:8,div:1,attrs:[[1,4,0],[2,4,4]]}]),NS,NF,rows,
    spark(x,y,vx,vy,t,life,size){one.set([x,y,vx,vy,t,life,size,Math.random()]);gl.bindBuffer(gl.ARRAY_BUFFER,spk);gl.bufferSubData(gl.ARRAY_BUFFER,L.si*32,one);L.si=(L.si+1)%NS},
    burst(x,y,t,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=40+Math.random()*190;L.spark(x,y,Math.cos(a)*v,Math.sin(a)*v,t,1+Math.random()*1.6,.8+Math.random()*1.5)}},
    feather(x,y,vx,vy,t){L.alive=L.alive.filter(e=>e>t);if(L.alive.length>=(few?5:9))return;const life=6.5+Math.random()*3,big=Math.min(K.W,K.H);one.set([x,y,vx,vy,t,life,big*(.20+Math.random()*.17)+30,Math.random()]);
      gl.bindBuffer(gl.ARRAY_BUFFER,fea);gl.bufferSubData(gl.ARRAY_BUFFER,L.fi*32,one);L.fi=(L.fi+1)%NF;L.alive.push(t+life)},
    /* pack the ribbons end to end; each starts and ends at no width, so the joins can't be seen */
    pack(t){let o=0,n=0;const put=(p,w)=>{for(const s of [-1,1]){R[o++]=p[0];R[o++]=p[1];R[o++]=p[2];R[o++]=w;R[o++]=s}n++};
      L.strokes=L.strokes.filter(s=>{let k=0;while(k<s.p.length&&t-s.p[k][2]>FL_LIFE)k++;if(k)s.p.splice(0,k);return s.p.length>1||s.on});
      for(const s of L.strokes){const N=s.p.length;if(N<2||n+N>MAXP-2)continue;if(!n)put(s.p[0],0);for(let i=0;i<N;i++)put(s.p[i],i===0||i===N-1&&!s.on?0:s.p[i][3])}
      if(!n)return L.count=0;const z=[R[o-10],R[o-9],R[o-8]];put(z,0);gl.bindBuffer(gl.ARRAY_BUFFER,rib);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.subarray(0,o));return L.count=Math.max(0,(n-2)*2)}};
  return L}
/* One finger (or the mouse, or the tune playing itself): eases toward where you are, leaving ribbon points and sparks on the way. */
function fluteHand(light,few,x,y,t){
  const s={p:[],on:true};light.strokes.push(s);const H={x,y,tx:x,ty:y,vx:0,vy:0,w:30,sp:0,note:-1,born:t,
    step(t,dt){if(!dt)return;const n=Math.min(24,Math.max(2,Math.ceil(Math.hypot(H.tx-H.x,H.ty-H.y)/12))),g=dt/n;let moved=0;
      /* a soft spring, so quick jerky moves still leave a smooth curve */
      for(let i=1;i<=n;i++){H.vx+=((H.tx-H.x)*H.w*H.w-H.vx*2*H.w)*g;H.vy+=((H.ty-H.y)*H.w*H.w-H.vy*2*H.w)*g;const nx=H.x+H.vx*g,ny=H.y+H.vy*g,d=Math.hypot(nx-H.x,ny-H.y),tt=t-dt+dt*i/n,L=s.p[s.p.length-1];moved+=d;H.dx=nx-H.x;H.dy=ny-H.y;H.x=nx;H.y=ny;
        if(!L||Math.hypot(nx-L[0],ny-L[1])>3.5){s.p.push([nx,ny,tt,Math.min(1,(t-H.born)*5)*(.55+.45*Math.min(1,H.sp/900))]);
          const m=few?.35:1;if(Math.random()<1.4*m){const q=Math.max(.01,d),a=(Math.random()-.5)*70;light.spark(nx+(Math.random()-.5)*8,ny+(Math.random()-.5)*8,-H.dy/q*a-H.dx/q*18,H.dx/q*a-H.dy/q*18,tt,1.1+Math.random()*2.2,.5+Math.random()*1.1)}}}
      H.sp+=(moved/dt-H.sp)*(1-Math.exp(-dt*9))},
    end(){s.on=false}};return H}
