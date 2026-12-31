/* Burn: tasks are strips of paper. Finish one and it catches fire where you touched it. The timer is a sheet that burns down as you work. */
old("burn",{cap:1.8e6,start(K){const gl=glOf(K);if(!gl)return;
  const s=shader(gl,NOISE+`uniform vec2 R;uniform float T,k;uniform sampler2D X;uniform vec4 Q[6],Z[6],F[9];
  vec3 hot(float v){return vec3(1.7,.52,.09)*smoothstep(0.,.5,v)+vec3(.9,.95,.35)*smoothstep(.4,.9,v)+vec3(.3,.4,.6)*smoothstep(.85,1.3,v);}
  float flame(vec2 p,vec4 f,float id){vec2 q=(p-f.xy)/f.z;q.y=-q.y;if(q.y<-.06||q.y>1.25||abs(q.x)>.6)return 0.;float y=clamp(q.y,0.,1.3);q.x+=(ns(vec2(y*2.6-T*2.1,id*9.))-.5)*.34*y+(ns(vec2(y*6.-T*4.3,id*5.))-.5)*.12*y;
    float w=.21*pow(y+.015,.42)*pow(max(1.06-y,0.),.75)*1.5;return smoothstep(w,w*.05,abs(q.x))*smoothstep(-.05,.05,q.y)*smoothstep(1.1,.5,y)*(1.15-.25*y);}
  void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),u=p/R;vec3 c=vec3(.028,.02,.022);c+=vec3(.16,.045,.01)*pow(max(0.,1.-length((u-vec2(.5,1.05))*vec2(1.,1.4))),2.);vec4 x=texture(X,u);float lit=0.;vec3 fl=vec3(0);bool pap=false;
    for(int i=0;i<6;i++){vec4 q=Q[i],z=Z[i];if(q.z<2.)continue;vec2 m=vec2(46.,64.)*k;if(p.x<q.x-m.x||p.x>q.x+q.z+m.x||p.y<q.y-m.y*1.7||p.y>q.y+q.w+m.x)continue;
      float n=fb(p/(24.*k)+float(i)*7.),d=z.w>.5?(q.y+q.w-p.y)/q.w+(n-.5)*.16:length(p-z.xy)/(330.*k)+(n-.5)*.42,fr=z.w>.5?z.z:z.z*(q.z/(330.*k)+.5)-.22;bool in_=p.x>q.x&&p.x<q.x+q.z&&p.y>q.y&&p.y<q.y+q.w;float g=d-fr,wd=z.w>.5?.05:.1,on=step(.001,z.z)*step(z.z,.999);
      if(p.x>q.x-6.*k&&p.x<q.x+q.z+6.*k&&p.y>q.y-5.*k&&p.y<q.y+q.w+5.*k)pap=true;if(in_&&(z.z<.001||g>0.)){vec3 pc=x.rgb/max(x.a,.01);float ch=smoothstep(wd*2.6,0.,g)*step(.001,z.z);pc=mix(pc,vec3(.09,.04,.02),ch*.95);pc+=vec3(1.8,.5,.06)*smoothstep(wd*.42,0.,g)*on*(.7+.5*ns(p/(5.*k)+T*3.));c=mix(c,pc*pc*vec3(2.1,1.75,1.35)+pc*.12,x.a);}
      if(on>.5){vec2 up=vec2(0.,1.)*k;float f=0.;for(int j=0;j<6;j++){vec2 s_=p+up*float(j)*11.+vec2((ns(vec2(p.y/(20.*k)+T*5.,float(j)))-.5)*16.*k,0.);if(s_.x<q.x||s_.x>q.x+q.z||s_.y<q.y||s_.y>q.y+q.w)continue;float n2=ns(s_/(18.*k)+3.),d2=z.w>.5?(q.y+q.w-s_.y)/q.w+(n2-.5)*.12:length(s_-z.xy)/(330.*k)+(n2-.5)*.3;f+=exp(-abs(d2-fr)*(z.w>.5?46.:22.))*(1.-float(j)*.14);}
        f*=.35+1.1*ns(vec2(p.x/(11.*k),p.y/(26.*k)+T*7.));fl+=hot(f*.62);}}
    if(!pap)c=mix(c,x.rgb/max(x.a,.01),x.a);
    for(int i=0;i<9;i++){if(F[i].z<1.)continue;float v=flame(p,F[i],float(i));fl+=hot(v*1.15);float d=length(p-F[i].xy+vec2(0.,F[i].z*.4))/F[i].z;c+=vec3(.5,.17,.04)*exp(-d*2.1)*.55*(.85+.3*ns(vec2(T*6.,float(i))));if(v>.0&&(p.y-F[i].y)/F[i].z>-.13)fl+=vec3(-.2,.0,.7)*v*.5;}
    vec2 e=p/(38.*k);e.y+=T*2.2;e.x+=sin(e.y*.7+T)*.5;vec2 id=floor(e);float r=h1(id);if(r>.955){vec2 f=fract(e)-.5-(vec2(h1(id+3.),h1(id+7.))-.5)*.6;c+=vec3(1.6,.55,.1)*smoothstep(.09,.0,length(f))*smoothstep(.15,1.,u.y)*(.5+.5*sin(T*9.+r*900.));}
    c+=max(fl,vec3(-.1));c=1.-exp(-max(c,0.)*1.25);o=vec4(pow(c,vec3(.88)),1.);}`);if(!s)return;
  let c,x,tx,bn={},fk=0;const cream=["#efe0c2","#e9d6b2","#f2e6cd","#e6d3b4","#f0dfbe","#eadabc"];
  const sheet=(q,i)=>{x.save();x.translate(q.x+q.w/2,q.y+q.h/2);x.fillStyle=cream[i%6];x.beginPath();const n=Math.round(q.w/9);for(let j=0;j<=n;j++)x.lineTo(-q.w/2+j*q.w/n,-q.h/2+Math.sin(j*2.3+i)*1.1+Math.sin(j*5.1)*.8);for(let j=n;j>=0;j--)x.lineTo(-q.w/2+j*q.w/n,q.h/2+Math.sin(j*1.9+i)*1.2);x.fill();x.globalAlpha=.05;x.fillStyle="#5a3a10";for(let j=0;j<q.w*q.h/260;j++)x.fillRect(-q.w/2+(j*97.3)%q.w,-q.h/2+(j*31.7)%q.h,(j%4)+1,1);x.restore()};
  const rect=e=>{const r=BOX(e);return{x:r.left,y:r.top,w:r.width,h:r.height}};
  const page=()=>{const p=K.spot(),w=Math.min(p.w,K.W>819?620:900),h=Math.min(p.h*.94,w*.86);return{x:p.x-w/2,y:p.y-h/2,w,h}};
  const wicks=()=>{const p=K.spot(),a=[];a.push([p.x,p.y+p.h*.46,p.h*(.5+.075*(D.doneN())),1]);return a};
  const draw=()=>{const r=Math.min(1.5,K.k);if(!c||c.width!==Math.round(K.W*r)){[c,x]=paper2d(Math.round(K.W*r),Math.round(K.H*r))}x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,K.W,K.H);x.textBaseline="middle";const big=K.W>819;
    $$(".tk",K.app).forEach((e,i)=>{const q=rect(e);sheet(q,i);x.fillStyle="#241608";x.textAlign="left";x.font=`${big?21:18}px "Special Elite", Courier, monospace`;x.fillText(K.txt(D.tasks[i].t),q.x+18,q.y+q.h/2+2);x.textAlign="right";x.font=`${big?15:13}px "Special Elite", Courier, monospace`;x.fillText(K.txt(D.tasks[i].w),q.x+q.w-16,q.y+q.h/2+2)});
    
    tx?up(gl,tx,c):tx=tex(gl,c)};
  document.fonts.load('20px "Special Elite"',"A").catch(()=>{}).then(()=>K.on&&draw());for(const q of D.tasks)bn[q.id]={v:q.done?1:0,x:0,y:0};
  return{size:draw,tab(){draw()},on(w,q){if(w==="task"){const b=bn[q.id],a=K.at||{x:0,y:0};if(q.done){b.v=Math.max(b.v===1?0:b.v,.002);b.x=a.x;b.y=a.y}else b.v=0}if(["tick","water"].includes(w))draw();},
    frame(t,dt){const Q=new Float32Array(24),Z=new Float32Array(24),F=new Float32Array(36),k=K.k;fk=Math.max(0,fk-dt*2.2);$$(".tk",K.app).forEach((e,i)=>{const r=rect(e),b=bn[D.tasks[i].id];if(D.tasks[i].done)b.v=Math.min(1,b.v+dt*.85);Q.set([r.x*k,r.y*k,r.w*k,r.h*k],i*4);Z.set([b.x*k,b.y*k,b.v,0],i*4)});
      
      wicks().forEach(([X,Y,s,on],i)=>on&&F.set([X*k,Y*k,s*k*(1+(fk?fk*.35:0)),0],i*4));toScreen(gl,K);if(tx)s.draw({R:[K.cv.width,K.cv.height],T:t,k,X:tx,Q,Z,F})}}}});
