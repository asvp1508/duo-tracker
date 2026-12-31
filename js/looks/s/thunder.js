/* Thunder god: Hokusai's ink storm, turned red and black. Finishing something throws lightning; starting the timer winds up the storm. */
const THC=["polygon(0 14%,100% 0,97% 88%,2% 100%)","polygon(2% 0,98% 10%,100% 100%,0 90%)","polygon(0 6%,99% 0,96% 100%,3% 92%)"];
say20("thunder",{
  today:()=>`<h1><span class="n">${v("left")}</span><span class="w">to go</span></h1><div class="tks">${rows(t=>`<span class="s" style="clip-path:${THC[t.id%3]}"><b>${t.t}</b><small>${t.w}</small></span>`)}</div>
    <div class="foot"><button data-lwgo class="go"><span style="clip-path:${THC[0]}">${D.subject} <b>${v("time")}</b></span></button><button data-act="water"><b>${v("water")}/${D.waterGoal}</b><small>water</small></button><div><b>${D.streak}</b><small>days</small></div></div>`,
  focus:()=>`<h2><span>${v("mm")}</span><span>${v("ss")}</span></h2><p>${D.subject}</p><div class="btns"><button data-act="play"><span style="clip-path:${THC[1]}">${v("play")}</span></button><button data-go="today"><span style="clip-path:${THC[2]}">Back</span></button></div>`,
  async start(K){const cv=document.createElement("canvas");cv.className="cv";K.root.prepend(cv);const im=await K.img("img/looks/thunder/t.webp");if(!K.on)return;
    const G=glaze(K,cv,im,`uniform float F,B,X;void main(){vec2 u=uv();vec2 a=vec2(1.,2.22),c=vec2(.535,.628);vec2 p=(u-c)*a;float r=length(p);
      float sw=exp(-r*r*(9.-6.*F))*(sin(T*.7)*.16+X);float s=sin(sw),k=cos(sw);p=mat2(k,s,-s,k)*p;u=c+p/a;
      vec2 w=vec2(fb(u*vec2(7.,15.)+T*.10),fb(u*vec2(7.,15.)-T*.09+7.))-.47;vec3 c0=texture2D(I,u).rgb;float fig=smoothstep(.06,.2,min(c0.g,c0.b));float body=smoothstep(.36,.29,length((u-vec2(.60,.29))*vec2(.72,1.)));
      u+=w*vec2(.05,.022)*(1.-body*.88)*(1.+F*1.2);vec3 c1=texture2D(I,u).rgb;float g=smoothstep(.06,.2,min(c1.g,c1.b));
      /* ink drawn as printed dots where it fades out */
      float l=clamp(c1.r/.925,0.,1.);vec2 d=mat2(.707,.707,-.707,.707)*gl_FragCoord.xy/(R.x>1100.?7.:5.);float dot_=length(fract(d)-.5);float ht=smoothstep(dot_-.10,dot_+.10,(l-.12)*.86);float mid=smoothstep(.10,.3,l)*smoothstep(.95,.7,l)*(1.-body);l=mix(l,ht,mid*.8);
      vec3 red=vec3(.925,.02,.085);vec3 o=mix(red*l,c1,max(g,body*.9));
      float bo=0.;if(B>0.){float x=u.x-.62-.9*(u.y-.3)*sin(X*3.+1.)*.4;x+=(fb(vec2(u.y*9.,floor(T*18.)))-.47)*.42+(fb(vec2(u.y*34.,floor(T*18.)+4.))-.47)*.10;bo=(.0045/(abs(x)+.0012)+.02/(abs(x)+.06))*B;}
      o=mix(o,vec3(1.)-o*vec3(.9,1.,1.),step(.72,B)*.85);o+=vec3(1.,.95,.88)*min(bo,1.4);gl_FragColor=vec4(o,1.);}`,{fx:.58,fy:.3,cap:2e6});if(!G)return;K.G=G;K.B=0;let f=0,X=0,z=1.02,fx=.58,fy=.30;
    K.frame((t,dt)=>{const F=D.tab==="focus",w=K.wide;f=ease(f,F?(D.running?1:.35):0,dt,1.6);X+=dt*f*(D.running?1.5:.25)*(F?1:0);if(!F)X=ease(X,0,dt,2);z=ease(z,F?(w?1.05:1.5):(w?.60:1.02)+.02*Math.sin(t*.4),dt,2.6);fx=ease(fx,F?.535:(w?.5:.56),dt,2.6);fy=ease(fy,F?(w?.62:.60):(w?.33:.31),dt,2.6);
      K.B=Math.max(0,K.B-dt*2.2);if(K.B>.4&&Math.random()<.12)K.B=Math.min(1,K.B+.3);Object.assign(G,{zoom:z,fx,fy});G.draw({F:f,B:CALM?0:K.B,X})})},
  say(K,w,t){if((w==="task"&&t.done)||(w==="run"&&t)){K.B=1.1;if(!CALM)K.root.animate([{transform:"none"},{transform:"translate(-7px,5px) rotate(-.5deg)"},{transform:"translate(6px,-4px) rotate(.4deg)"},{transform:"translate(-3px,2px)"},{transform:"none"}],{duration:340})}},size(K){K.G?.size()}});
