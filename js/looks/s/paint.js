/* Paint: a real liquid simulation. Every tap, tick and text throws wet colour into it, and your finger stirs it. */
old("paint",{cap:1.5e6,anywhere:true,hover:true,start(K){const gl=glOf(K);if(!gl)return;if(!gl.getExtension("EXT_color_buffer_float")&&!gl.getExtension("EXT_color_buffer_half_float"))return;
  const H=`in vec2 z;uniform vec2 px;uniform sampler2D V,S,P;`,v=`#version 300 es
in vec2 p;out vec2 z;void main(){z=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,S=f=>shader(gl,H+f,v);
  const adv=S(`uniform float dt,k;void main(){vec2 q=z-dt*texture(V,z).xy*px;o=texture(S,q)/(1.+k*dt);}`),
    spl=S(`uniform vec2 at;uniform vec3 c;uniform float r,as;void main(){vec2 d=z-at;d.x*=as;o=texture(S,z)+vec4(c*exp(-dot(d,d)/r),0.);}`),
    crl=S(`void main(){float a=texture(V,z+vec2(px.x,0)).y-texture(V,z-vec2(px.x,0)).y-texture(V,z+vec2(0,px.y)).x+texture(V,z-vec2(0,px.y)).x;o=vec4(a*.5);}`),
    vor=S(`uniform float dt;void main(){float l=texture(S,z-vec2(px.x,0)).x,r=texture(S,z+vec2(px.x,0)).x,b=texture(S,z-vec2(0,px.y)).x,t=texture(S,z+vec2(0,px.y)).x,c=texture(S,z).x;vec2 f=vec2(abs(t)-abs(b),abs(r)-abs(l));f=f/(length(f)+1e-4)*24.*c;f.y*=-1.;o=vec4(clamp(texture(V,z).xy+f*dt,-900.,900.),0,1);}`),
    div=S(`void main(){o=vec4(.5*(texture(V,z+vec2(px.x,0)).x-texture(V,z-vec2(px.x,0)).x+texture(V,z+vec2(0,px.y)).y-texture(V,z-vec2(0,px.y)).y));}`),
    prs=S(`void main(){o=vec4((texture(P,z-vec2(px.x,0)).x+texture(P,z+vec2(px.x,0)).x+texture(P,z-vec2(0,px.y)).x+texture(P,z+vec2(0,px.y)).x-texture(S,z).x)*.25);}`),
    grd=S(`void main(){o=vec4(texture(V,z).xy-.5*vec2(texture(P,z+vec2(px.x,0)).x-texture(P,z-vec2(px.x,0)).x,texture(P,z+vec2(0,px.y)).x-texture(P,z-vec2(0,px.y)).x)*2.,0,1);}`),
    out=S(`float L(vec2 q){vec3 c=texture(S,q).rgb;return max(c.r,max(c.g,c.b));}void main(){vec3 c=texture(S,z).rgb;vec2 e=px*1.4;vec2 g=vec2(L(z+vec2(e.x,0))-L(z-vec2(e.x,0)),L(z+vec2(0,e.y))-L(z-vec2(0,e.y)));vec3 n=normalize(vec3(-g*1.5,.32));
      float l=dot(n,normalize(vec3(-.45,.7,.6)));c=1.-exp(-c*3.4);c*=.72+.5*l;c+=pow(max(l,0.),34.)*.55*smoothstep(.1,.5,L(z));o=vec4(c,1.);}`);if(!out)return;
  let vel,dye,pr,cu,dv,as,n=0;const cols=[[1,.13,.06],[1,.55,.02],[.06,.25,1],[1,.08,.45],[0,.75,.62],[.55,.12,1]],
    pass=(s,to,u)=>{to.to();s.draw(u);to.swap()},P=f=>[1/f.w,1/f.h];
  const drop=(x,y,dx,dy,c,r=.0011)=>{const at=[x/K.W,1-y/K.H];pass(spl,vel,{S:vel.t,at,c:[dx,-dy,0],r:r*1.6,as,px:P(vel)});pass(spl,dye,{S:dye.t,at,c,r,as,px:P(dye)})};
  const burst=(x,y,c,m=1)=>{for(let i=0;i<9;i++){const a=i*.698+Math.random();drop(x+Math.cos(a)*16,y+Math.sin(a)*16,Math.cos(a)*620*m,Math.sin(a)*620*m,(i%3?c:cols[(n+i)%6]).map(v=>v*.95),.0012*m)}n++};
  return{size(){as=K.W/K.H;const s=K.W>819?1024:640,mk=q=>as>1?[Math.round(q*Math.min(as,1.8)),q]:[q,Math.round(q/as)];if(!vel){vel=fbo(gl,...mk(144));dye=fbo(gl,...mk(s*.75|0));pr=fbo(gl,...mk(144));cu=fbo(gl,...mk(144));dv=fbo(gl,...mk(144))}},
    tab(f){const p=K.spot();setTimeout(()=>K.on&&burst(p.x,p.y,cols[0],1.5),f?100:0)},
    on(w,x){const a=K.at||{x:K.W/2,y:K.H/2},p=K.spot();if(w==="task"&&x.done){burst(p.x,p.y,cols[x.id%6],1.7);burst(a.x,a.y,cols[x.id%6],.7)}if(w==="water")burst(p.x,p.y,cols[2],1.4);
      },
    frame(t,dt){const p=K.spot(),m=K.ptr,dx=m.x-m.px,dy=m.y-m.py;if(Math.abs(dx)+Math.abs(dy)>.5&&Math.hypot(dx,dy)<300)drop(m.x,m.y,dx*36,dy*36,cols[(t*.8|0)%6].map(v=>v*(m.down?.34:.13)),m.down?.0011:.0005);
      const run=D.running,sp=run?1.6:.55,R=p.r*.55;for(let i=0;i<2;i++){const a=t*sp+i*3.1416,c=cols[(i*2+(t*.12|0))%6];drop(p.x+Math.cos(a)*R,p.y+Math.sin(a)*R*.8,-Math.sin(a)*(run?300:150),Math.cos(a)*(run?300:150),c.map(v=>v*(run?.12:.1)),.0007)}
      const q=P(vel);pass(crl,cu,{V:vel.t,px:q});pass(vor,vel,{V:vel.t,S:cu.t,px:q,dt});pass(div,dv,{V:vel.t,px:q});for(let i=0;i<14;i++)pass(prs,pr,{P:pr.t,S:dv.t,px:q});pass(grd,vel,{V:vel.t,P:pr.t,px:q});
      pass(adv,vel,{V:vel.t,S:vel.t,px:q,dt,k:.5});pass(adv,dye,{V:vel.t,S:dye.t,px:[1/vel.w,1/vel.h],dt,k:.26});toScreen(gl,K);out.draw({S:dye.t,px:P(dye)})}}}});
