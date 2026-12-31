/* The kit a scene draws with: its box, a frame loop, listeners and pictures that all end with it. W and H are the scene's own size, which is
   a little bigger than the space it has on a small phone (z shrinks it to fit). */
const lwCalm=matchMedia("(prefers-reduced-motion: reduce)").matches;
function lwKit(root,box){const ab=new AbortController(),K={root,on:true,play:true,t:0,...box,wide:box.W>819,fr:[],signal:ab.signal,
    img:src=>new Promise((y,n)=>{const i=new Image();i.onload=()=>(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>y(i));i.onerror=n;i.src=src}),
    /* a run of rendered moments, packed eight to a picture */
    reel(base,n,w,h){const L=[],N=Math.ceil(n/8);for(let j=0;j<N;j++)K.img(`${base}${j}.webp`).then(x=>L[j]=x).catch(()=>{});return{has:i=>i>=0&&i<n&&!!L[i>>3],all:()=>L.filter(Boolean).length===N,put:(c,i,W,H)=>c.drawImage(L[i>>3],(i&3)*w,(i>>2&1)*h,w,h,0,0,W,H)}},
    listen(e,n,f,o={}){(e||window).addEventListener(n,f,{signal:ab.signal,...o})},frame(f){K.fr.push(f)},again(){lwDrop();lwPaint()},
    end(){K.on=false;ab.abort();K.bye?.()}};
  /* it stops while you can't see it: another tab, scrolled past, the study timer, the phone asleep */
  let last=0;const go=ts=>{if(!K.on)return;requestAnimationFrame(go);const dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;if(document.hidden||!K.play||document.querySelector("#focus,#trailer,#desk,#sand,#jarvis,#airDraw"))return;K.t+=dt;for(const f of K.fr)f(K.t,dt)};requestAnimationFrame(go);return K}
/* where something is, and where a finger is, in the scene's own numbers */
const lwBox=el=>{const r=el.getBoundingClientRect(),h=lwSc.getBoundingClientRect(),z=LWS.z;return{left:(r.left-h.left)/z,top:(r.top-h.top)/z,right:(r.right-h.left)/z,bottom:(r.bottom-h.top)/z,width:r.width/z,height:r.height/z,x:(r.left-h.left)/z,y:(r.top-h.top)/z}};
const lwPX=e=>(e.clientX-lwSc.getBoundingClientRect().left)/LWS.z,lwPY=e=>(e.clientY-lwSc.getBoundingClientRect().top)/LWS.z;
const lwEase=(a,b,dt,k=4)=>a+(b-a)*(1-Math.exp(-dt*k));
