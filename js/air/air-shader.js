/* ---------- draw in the air: the glow ----------
   Every little piece of line is one stretched glow: white hot in the middle, colour around it, then a soft halo. The pieces join with
   "keep the brighter one" (MAX), so a stroke is one even line with no beads where pieces meet. The canvas is see-through, which lets the
   camera show behind it. */
const AIR_VS=`#version 300 es
in vec2 q;in vec4 a;in vec4 b;in vec4 c;
uniform vec2 res,rot;uniform float zoom,dist;
out vec2 vp;out float vl,vr,vu;out vec3 vc;out float vf;
vec3 turn(vec3 p){float cy=cos(rot.x),sy=sin(rot.x),cp=cos(rot.y),sp=sin(rot.y);
  float x=p.x*cy+p.z*sy,z=p.z*cy-p.x*sy;return vec3(x,p.y*cp-z*sp,p.y*sp+z*cp);}
void main(){
  vec3 A=turn(a.xyz),B=turn(b.xyz);float s=min(res.x,res.y)*zoom;
  float da=max(.3,dist-A.z),db=max(.3,dist-B.z),ka=s/da,kb=s/db;
  vec2 pa=A.xy*ka,pb=B.xy*kb,d=pb-pa;float L=length(d);d=L>.001?d/L:vec2(1.,0.);
  float near=(q.x<0.?ka:kb),w=mix(a.w,b.w,q.x*.5+.5),r=max(1.1,w*near),R=max(r,max(a.w*ka,b.w*kb))*5.5;
  vec2 o=vec2(q.x*(L*.5+R),q.y*R);vp=vec2(o.x+L*.5,o.y);vl=L;vr=r;vu=c.w;vc=c.rgb;
  vf=clamp(1.35-.28*mix(da,db,.5)*1.6/dist,.35,1.15);
  vec2 P=(pa+pb)*.5+d*o.x+vec2(-d.y,d.x)*o.y;gl_Position=vec4(P/res*2.,0.,1.);
}`;
const AIR_FS=`#version 300 es
precision highp float;
in vec2 vp;in float vl,vr,vu;in vec3 vc;in float vf;uniform float time;out vec4 o;
void main(){
  float d=length(vec2(vp.x-clamp(vp.x,0.,vl),vp.y))/vr;
  float core=smoothstep(1.,.25,d),body=exp(-d*d*.55),halo=.42*exp(-d*.8)*smoothstep(5.5,3.,d);
  float run=vu<0.?.75+.25*sin(time*.9+vu*40.):.86+.34*pow(.5+.5*sin(vu*2.4-time*2.6),6.);
  vec3 k=(vc*(body+halo)+vec3(1.,.97,.92)*core*.85)*vf*run;
  k=min(k,1.);float m=max(k.r,max(k.g,k.b));if(m<.004)discard;o=vec4(k,m);
}`;
/* Makes the drawing engine for one canvas, or null when this device can't (no WebGL 2). */
function airGL(cv){
  const g=cv.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return null;
  const P=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,AIR_VS],[g.FRAGMENT_SHADER,AIR_FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);g.attachShader(P,h)}
  g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){console.warn("air shader",g.getProgramInfoLog(P));return null}
  g.useProgram(P);const at=n=>g.getAttribLocation(P,n),un=n=>g.getUniformLocation(P,n),U={res:un("res"),rot:un("rot"),zoom:un("zoom"),dist:un("dist"),time:un("time")};
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
  g.enableVertexAttribArray(at("q"));g.vertexAttribPointer(at("q"),2,g.FLOAT,false,0,0);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
  ["a","b","c"].forEach((n,i)=>{g.enableVertexAttribArray(at(n));g.vertexAttribPointer(at(n),4,g.FLOAT,false,48,i*16);g.vertexAttribDivisor(at(n),1)});
  g.enable(g.BLEND);g.blendEquation(g.MAX);g.blendFunc(g.ONE,g.ONE);
  return {fill:f=>g.bufferData(g.ARRAY_BUFFER,f,g.DYNAMIC_DRAW),
    draw(n,v){g.viewport(0,0,cv.width,cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.uniform2f(U.res,cv.width,cv.height);g.uniform2f(U.rot,v.yaw,v.pitch);g.uniform1f(U.zoom,v.zoom*AIR_LENS);g.uniform1f(U.dist,AIR_FAR);g.uniform1f(U.time,v.time);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n)},
    end(){const x=g.getExtension("WEBGL_lose_context");if(x)x.loseContext()}}}
