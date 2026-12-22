/* ===== Lantern river: each night you write one good thing and it floats off down a mountain river as a paper lantern. ===== */
function riverOpen(write){lnLoad();return wonderOpen({id:"river",label:"Lantern river",html:riverHTML(),make:(K,el)=>riverMake(K,el,write)})}
async function riverMake(K,el,write){
  const gl=K.gl,MAX=1200,back=K.prog(WG_FULL,RV_BACK),lan=K.prog(RV_LAN_V,RV_LAN_F),D=new Float32Array(MAX*8),buf=K.buf(D),vao=K.vao([{buf,stride:8,div:1,attrs:[[0,4,0],[1,4,4]]}]),empty=K.vao([]);
  const [valley,paper,lamp,ok]=await Promise.all([K.tex("img/wonders/valley.webp"),K.tex("img/wonders/lanterns.webp"),K.tex("img/wonders/lamp.webp"),K.ready()]);if(!ok||!valley||!paper||!lamp)return null;
  const cam=rvCamera();let I=[],F=1,H=1,now=0,n=0,born=null;
  const A={cam,get items(){return I},
    fill(){const was=new Map(I.map(i=>[i.l.id,i]));I=rvPlace(lnWater());for(const i of I){const o=was.get(i.l.id);if(o){i.yaw=o.yaw;i.go=o.go;i.t0=o.t0}}cam.max=I.reduce((m,i)=>Math.max(m,i.n*RV_STEP),0);panel.refresh()},
    /* a new lantern starts dark right in front of you, catches, then drifts out to tonight's place */
    launch(id){const i=I.find(x=>x.l.id===id);if(!i)return;cam.to(0);if(reduce)return;i.go=0;i.t0=now;born=i;if(sndOn("alert"))tones([[523.25,.5,3],[783.99,.62,3],[1174.66,.95,3.4]],.06)},
    /* what's under this point of the screen: the nearest lantern whose shape covers it */
    hit(px,py){let b=null;for(const i of I){const z=i.z-cam.z;if(z<4.9||z>60)continue;const f=F/K.d,X=K.W/2+i.x/z*f,Y=H/K.d+1.45/z*f,c=i.s*1.975*f/z,w=Math.max(16,c*(i.l.k===2?.5:.36)),h=Math.max(22,c*.8);if(Math.abs(px-X)<w&&py<Y+Math.max(8,c*.1)&&py>Y-h&&(!b||z<b.z-cam.z))b=i}return b},
    resize(){const w=gl.canvas.width,h=gl.canvas.height;F=Math.max(w/1.2,h*.72);H=Math.round(h*(w<h?.44:.47))},
    draw(t,dt){now=t;cam.step(dt);if(born){const a=t-born.t0;born.go=Math.min(1,Math.max(0,(a-1.6)/6.5));born.lit=Math.min(1,Math.max(0,(a-.45)/1.1));if(born.go>=1)born=null}
      n=0;for(const i of I){const e=1-Math.pow(1-i.go,2.4),x=i.x*e,z0=i.z*e+(1-e)*4.1,z=z0-cam.z;if(z<(i===born?2.7:4.6)||z>330||n>=MAX)continue;if(!reduce)i.yaw+=i.spin*dt;
        D.set([x,z0,i.s,((i.yaw%1.5708)+1.5708)%1.5708,i.seed,i.go<1?i.lit:1,i.l.k,i.go<1?1:Math.min(1,Math.max(0,(z-4.6)/.9))],n*8);n++}
      gl.disable(gl.BLEND);for(const P of [back,lan]){gl.useProgram(P.p);gl.uniform2f(P.u("R"),gl.canvas.width,gl.canvas.height);for(const [k,v] of [["T",t],["F",F],["H",H],["Z",cam.z]])gl.uniform1f(P.u(k),v);
        if(P===back){gl.bindVertexArray(empty);K.bind(P,"A",valley,0);gl.drawArrays(gl.TRIANGLES,0,3)}}
      if(n){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,D.subarray(0,n*8));K.bind(lan,"A",paper,0);K.bind(lan,"B",lamp,1);for(const m of [0,1]){gl.uniform1f(lan.u("M"),m);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}}
      panel.tick()}};
  const panel=riverPanel(K,el,A,write);A.back=panel.back;A.key=panel.key;A.fill();return A}
