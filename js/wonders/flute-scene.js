/* ===== Krishna's flute: his 4K Krishna by the moonlit lake, dark at first. Draw anywhere: gold light follows your finger, each place on the
   screen is a note, feathers drift down, and the more you play the more of him the light reveals. Nothing is saved. ===== */
const FL_REVEAL=11; /* seconds of playing until the picture is fully lit */
const fluteHTML=()=>`<div class="wd-top"><small>KRISHNA'S FLUTE</small><h2>Draw, and he plays</h2><p>Drag anywhere. Low notes on the left, high on the right. Keep playing and the light finds him.</p></div>
  <div class="wd-bar"><button data-fl="tune"><span class="a">Play a tune</span><span class="b">Stop the tune</span></button><button data-fl="mute" aria-pressed="false">Sound on</button></div>`;
function fluteOpen(){return wonderOpen({id:"flute",label:"Krishna's flute",html:fluteHTML(),make:fluteMake})}
async function fluteMake(K,el){
  const gl=K.gl,few=reduce||vxWeak(),back=K.prog(WG_FULL,FL_BACK),rib=K.prog(FL_RIB_V,FL_RIB_F),spk=K.prog(FL_SPK_V,FL_SPK_F),fea=K.prog(FL_FEA_V,FL_FEA_F);
  const [art,ftex,ok]=await Promise.all([K.tex("img/ka-hero.webp"),K.tex("img/wonders/feather.webp"),K.ready()]);if(!ok||!art||!ftex)return null;
  const light=fluteLight(K,few),empty=K.vao([]),rings=new Float32Array(24).fill(-99),C=[0,0,1,1];let ri=0,lit=reduce?1:0,ember=0,feaT=-9,now=0;
  const P=flutePlayer(K,el,light,few,h=>{rings.set([.5225,.915,now,.5+.5*Math.random()],ri*4);ri=(ri+1)%6;light.burst(h.x,h.y,now,few?5:16);
    if(now-feaT>.8){feaT=now;light.feather(h.x,h.y,-(h.dx||0)*6+(h.x<K.W*.56?-1:1)*(50+Math.random()*90),-50-Math.random()*60,now)}});
  /* the picture fills the screen; on a tall phone it's centred on his face and the flute */
  const fit=()=>{const w=gl.canvas.width,h=gl.canvas.height,s=Math.max(w/art.w,h/art.h),iw=art.w*s,ih=art.h*s,fx=w/h<1?.56:.5;C[0]=Math.min(0,Math.max(w-iw,w/2-iw*fx));C[1]=(h-ih)*.5;C[2]=iw;C[3]=ih};
  const btn=el.querySelector("[data-fl=mute]"),paint=()=>{const m=P.muted();btn.textContent=m?"Sound off":"Sound on";btn.setAttribute("aria-pressed",m)};paint();btn.onclick=()=>{P.mute();paint()};el.querySelector("[data-fl=tune]").onclick=()=>P.tune();
  return {P,light,resize:fit,close:P.close,lit:v=>v==null?lit:lit=v,
    draw(t,dt){now=t;const lv=P.step(t,dt);lit=Math.min(1,lit+lv*dt/FL_REVEAL);ember+=dt*(few?2:6)*(.4+lit);
      while(ember>1){ember--;light.spark((C[0]+C[2]*(.5225+(Math.random()-.5)*.30))/K.d,(C[1]+C[3]*.875)/K.d,(Math.random()-.5)*24,-22-Math.random()*50,t,3+Math.random()*3,.4+Math.random()*.8)}
      gl.disable(gl.BLEND);gl.useProgram(back.p);gl.bindVertexArray(empty);K.bind(back,"A",art,0);gl.uniform2f(back.u("R"),gl.canvas.width,gl.canvas.height);gl.uniform4f(back.u("C"),...C);gl.uniform1f(back.u("T"),t);gl.uniform1f(back.u("L"),lit);gl.uniform1f(back.u("B"),lv);gl.uniform4fv(back.u("P"),rings);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);const n=light.pack(t);
      if(n){gl.useProgram(rib.p);gl.bindVertexArray(light.vRib);gl.uniform2f(rib.u("S"),K.W,K.H);gl.uniform1f(rib.u("T"),t);for(let k=0;k<(few?6:12);k++){gl.uniform1f(rib.u("K"),k);gl.drawArrays(gl.TRIANGLE_STRIP,0,n)}}
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(fea.p);gl.bindVertexArray(light.vFea);K.bind(fea,"A",ftex,0);gl.uniform2f(fea.u("S"),K.W,K.H);gl.uniform3f(fea.u("C"),(C[0]+C[2]*.6)/K.d,(C[1]+C[3]*.42)/K.d,C[3]*.15/K.d);gl.uniform1f(fea.u("T"),t);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(light.rows+1)*2,light.NF);
      gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(spk.p);gl.bindVertexArray(light.vSpk);gl.uniform2f(spk.u("S"),K.W,K.H);gl.uniform1f(spk.u("T"),t);gl.uniform1f(spk.u("D"),K.d);gl.drawArrays(gl.POINTS,0,light.NS)}}}
