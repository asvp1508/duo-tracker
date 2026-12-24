/* ---------- Your trailer: drawing tools ----------
   A film is {c: canvas context, W, H, tall, D: the month, t: seconds in}. Every picture is worked out from the time alone,
   so playing, skipping and recording all show exactly the same thing. Sizes are in film pixels (1080 x 1920 or 1920 x 1080). */
const TR_GOLD="#ffcf7a",TR_ROSE="#ff9db0",TR_IVORY="#fff6e4";
const trC=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const trOut=k=>1-Math.pow(1-trC(k),3),trIO=k=>{k=trC(k);return k*k*(3-2*k)},trMix=(a,b,k)=>a+(b-a)*k;
const trHash=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
/* fades a scene's words in, and out again just before the cut */
const trShow=(p,len,from=0)=>trOut((p-from)/.45)*trC((len-p)/.22);

/* gold like poured metal: a bright band slides across as the shot moves */
function trGold(f,x,w,p){const g=f.c.createLinearGradient(x-w*.2,0,x+w*1.2,w*.12),m=trC(.15+p*.22,.12,.88);
  g.addColorStop(0,"#b97d2c");g.addColorStop(Math.max(.01,m-.22),"#e9b558");g.addColorStop(m,"#fffbe9");g.addColorStop(Math.min(.99,m+.12),"#f4cd7c");g.addColorStop(1,"#a96d22");return g}

/* One line of text, centred on x, shrunk until it fits max. o: w weight, ls letter spacing (in em), a alpha, fill, gold (seconds, for the moving shine) */
function trText(f,s,x,y,size,o={}){
  const c=f.c,max=o.max||f.W*.86,set=z=>{c.font=`${o.w||800} ${z}px Manrope, Inter, system-ui, sans-serif`;if("letterSpacing" in c)c.letterSpacing=(o.ls||0)*z+"px"};
  s=String(s);set(size);let w=c.measureText(s).width;if(w>max){size=Math.max(size*.35,size*max/w);set(size);w=c.measureText(s).width;while(w>max&&s.length>4){s=s.replace(/…$/,"").slice(0,-1).trimEnd()+"…";w=c.measureText(s).width}}
  c.globalAlpha=trC(o.a==null?1:o.a);c.textAlign="center";c.textBaseline="alphabetic";c.fillStyle=o.gold!=null?trGold(f,x-w/2,w,o.gold):o.fill||TR_IVORY;
  c.fillText(s,x+(o.ls||0)*size/2,y);c.globalAlpha=1;if("letterSpacing" in c)c.letterSpacing="0px";return {w,size}}
/* small capital line above a headline */
const trKick=(f,s,y,a)=>trText(f,String(s).toUpperCase(),f.W/2,y,f.tall?34:30,{w:700,ls:.3,a:a*.82,fill:"#e9d6b0"});

/* splits a headline over up to three lines at a size that fits */
function trLines(f,s,size,max){const c=f.c,words=String(s).split(/ +/);
  for(let z=size;;z*=.9){c.font=`800 ${z}px Manrope, Inter, system-ui, sans-serif`;const L=[""];
    words.forEach(w=>{const n=(L[L.length-1]+" "+w).trim();if(L[L.length-1]&&c.measureText(n).width>max)L.push(w);else L[L.length-1]=n});
    if((L.length<=3&&L.every(l=>c.measureText(l).width<=max))||z<size*.4)return {L:L.slice(0,3).map((l,i)=>i===2&&L.length>3?l+"…":l),z}}}

const trGlow=(f,col,x,y,r,a)=>{if(a<=0||r<=0)return;const c=f.c;c.globalCompositeOperation="lighter";c.globalAlpha=trC(a);c.drawImage(vxSprite(col,128),x-r,y-r,r*2,r*2);c.globalAlpha=1;c.globalCompositeOperation="source-over"};

/* the dark room every scene sits in: warm light from (lx, ly) and dust drifting through it */
function trRoom(f,lx,ly,a=1){const {c,W,H,t}=f;c.globalAlpha=1;c.fillStyle="#060403";c.fillRect(0,0,W,H);
  const R=Math.max(W,H)*.75,g=c.createRadialGradient(W*lx,H*ly,0,W*lx,H*ly,R);g.addColorStop(0,`rgba(122,74,26,${.5*a})`);g.addColorStop(.4,`rgba(64,34,14,${.34*a})`);g.addColorStop(1,"rgba(6,4,3,0)");c.fillStyle=g;c.fillRect(0,0,W,H);
  c.globalCompositeOperation="lighter";const spr=vxSprite(TR_GOLD,32);
  for(let i=0;i<64;i++){const z=.3+trHash(i)*1.2,x=((trHash(i+99)+t*.006*z*(i%2?1:-1)+Math.sin(t*.4+i)*.004)%1+1)%1,y=((trHash(i+222)-t*.012*z)%1+1)%1,s=(i%9===0?26:7)*z;
    c.globalAlpha=(i%9===0?.1:.32)*(.6+.4*Math.sin(t*1.3+i*2));c.drawImage(spr,x*W-s,y*H-s,s*2,s*2)}
  c.globalAlpha=1;c.globalCompositeOperation="source-over"}
