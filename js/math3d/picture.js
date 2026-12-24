/* See the math: draws one frame. shape(mesh) hands over a new surface, cutField(...) the face of a slice, draw(state) paints. */
function m3Picture(K){
  const {gl}=K,pS=K.prog(M3_SHAPE_V,M3_SHAPE_F),pF=K.prog(M3_FLAT_V,M3_FLOOR_F),pC=K.prog(M3_FLAT_V,M3_CUT_F),pL=K.prog(M3_LINE_V,M3_LINE_F),pB=K.prog(M3_BACK_V,M3_BACK_F);
  const mS=K.mesh(pS,{p:3,n:3,ao:2},true),mF=K.mesh(pF,{p:3,t:2}),mC=K.mesh(pC,{p:3,t:2}),mL=K.mesh(pL,{p:4,c:4,s:1}),mB=K.mesh(pB,{p:2}),tF=K.tex(),tC=K.tex();
  mB.fill({p:new Float32Array([-1,-1,3,-1,-1,3])});tF.fill(1,new Uint8Array([255]));
  const uv=new Float32Array([0,0,1,0,1,1,0,0,1,1,0,1]);let mesh=null;
  /* thick smooth lines: [from, to, colour with alpha, width in px] */
  const lines=(L,cam,W,H)=>{const P=[],C=[],S=[];for(const [a,b,c,w] of L){const A=cam.at(a),B=cam.at(b);if(A[3]<.01||B[3]<.01)continue;
      let dx=(B[0]/B[3]-A[0]/A[3])*W,dy=(B[1]/B[3]-A[1]/A[3])*H;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const v=(q,s)=>{P.push(q[0]-dy*s*w/W*q[3],q[1]+dx*s*w/H*q[3],q[2],q[3]);C.push(...c);S.push(s)};
      v(A,-1);v(B,-1);v(B,1);v(A,-1);v(B,1);v(A,1)}
    mL.fill({p:new Float32Array(P),c:new Float32Array(C),s:new Float32Array(S)});K.use(pL);mL.draw()};
  return {
    shape(M){mesh=M;mS.fill({p:M.P,n:M.N,ao:new Float32Array(M.P.length/3*2).fill(1)},M.I)},
    shaded(s){mS.fill({ao:s.ao},mesh.I);tF.fill(s.m,s.floor)},
    cutField(n,data){tC.fill(n,data,true)},
    draw(s){const c=gl.canvas,W=c.width,H=c.height,cam=s.cam;gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT);
      const eyes=()=>{K.set("eye",cam.eye);K.set("right",cam.right);K.set("up",cam.up);K.set("fwd",cam.fwd);K.set("M",cam.M)};
      gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);K.use(pB);K.set("mid",s.mid);K.set("asp",W/H);mB.draw();
      gl.enable(gl.DEPTH_TEST);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);
      const body=flip=>{K.use(pS);eyes();K.set("S",s.S);K.set("C",s.C);K.set("G",s.grid);K.set("T",mesh.T);K.set("box1",s.solid?1:0);K.set("cut",s.cut||[0,0,0,1]);K.set("shade",s.shade);K.set("flip",flip);mS.draw()};
      if(mesh&&cam.eye[2]>s.floor+.05){body(s.floor);const w=s.wide;mF.fill({p:new Float32Array([-w,-w,w,-w,w,w,-w,-w,w,w,-w,w].flatMap((v,i)=>i%2?[v,s.floor]:[v])),t:uv.map((v,i)=>.5+(v-.5)*w/2/s.S[i%2])});
        gl.enable(gl.BLEND);gl.depthMask(false);K.use(pF);eyes();K.set("shade",s.shade);K.set("wide",w);tF.bind();mF.draw();gl.depthMask(true);gl.disable(gl.BLEND)}
      if(mesh)body(-10);
      gl.enable(gl.BLEND);gl.depthMask(false);
      if(s.cutQuad){K.use(pC);eyes();K.set("solid",s.cutSolid?1:0);K.set("tint",s.tint);mC.fill({p:new Float32Array([0,1,2,0,2,3].flatMap(i=>s.cutQuad[i])),t:uv});tC.bind();gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-1);mC.draw();gl.disable(gl.POLYGON_OFFSET_FILL)}
      lines(s.lines,cam,W,H);gl.depthMask(true)}}}
