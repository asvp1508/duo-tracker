/* Chrome: one piece of liquid metal with a drop for every task. Finish one and it melts back into the middle. */
old("chrome",{cap:2.4e6,start(K){const gl=glOf(K);if(!gl)return;const s=shader(gl,CHROME_FS);if(!s)return;
  /* 0 = the body, 1 to 6 = the tasks, 7 = your finger. Screen points become the shader's units: 4 from top to bottom. */
  const B=Array.from({length:9},()=>({x:0,y:3.4,z:0,r:0,vx:0,vy:0,vz:0,vr:0,tx:0,ty:0,tz:0,tr:0,k:70,c:9})),to=(i,x,y,z,r)=>{const b=B[i];b.tx=x;b.ty=y;b.tz=z;b.tr=r},U=p=>p*4/K.H,X=x=>U(x-K.W/2),Y=y=>-U(y-K.H/2);
  const lay=t=>{const p=K.spot(),x=X(p.x),y=Y(p.y),R=U(p.r),f=B[7];to(0,x,y,0,R*(.4+.055*D.doneN()));
    D.tasks.forEach((k,i)=>{const a=t*.5+i*1.047,o=R*(.76+.07*Math.sin(t*.9+i*2)),d=k.done;to(i+1,x+(d?0:Math.cos(a)*o),y+(d?0:Math.sin(a)*o*.86),d?0:Math.sin(a+.8)*R*.5,d?0:R*(.13+.035*(i%3)))});to(8,x,y,0,0);
    if(K.ptr.down){f.k=260;f.c=26;to(7,X(K.ptr.x),Y(K.ptr.y),.25,.2)}else{f.k=60;f.c=9;to(7,x,y,0,0)}};
  return{on(w,x){if(w==="task"){B[x.id+1].vr+=1.2;setTimeout(()=>B[0].vr+=x.done?2.2:-1.4,150);$("h1 span",K.app)?.animate([{transform:"scale(1.25)"},{transform:"none"}],{duration:260,easing:"cubic-bezier(.2,1.6,.4,1)"})}if(w==="water")B[0].vr+=1.4},
    frame(t,dt){lay(t);for(let n=0;n<2;n++)for(const b of B){const h=dt/2;for(const [q,g] of [["x","tx"],["y","ty"],["z","tz"]]){b["v"+q]+=((b[g]-b[q])*b.k-b["v"+q]*b.c)*h;b[q]+=b["v"+q]*h}b.vr+=((b.tr-b.r)*110-b.vr*11)*h;b.r+=b.vr*h}
      const F=new Float32Array(36);B.forEach((b,i)=>F.set([b.x,b.y,b.z,Math.max(0,b.r)],i*4));toScreen(gl,K);
      s.draw({R:[K.cv.width,K.cv.height],T:t,K:K.q<.6?2:1,B:F,W:.028,M:[.97,.98,1],L1:[2.2,.5,.12],L2:[.25,.35,1.5],BG:[.016,.006,.009],I:.45})}}}});
