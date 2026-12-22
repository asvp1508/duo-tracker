/* Krishna on Today. His picture is painted once, at the screen's own sharpness, onto two still canvases: "scene" (sky, trees and water,
   whose black lets the theme through and whose light takes the theme's accent) goes behind the dots, "fig" (him, the moon and the
   lotus, solid and in their own colours) goes in front. Both are kept and reused, so a tap that redraws Today doesn't repaint him,
   and nothing has to be blended or masked while the background moves. Hidden on phones. */
const hkX=W=>W*(W<900?.76:.68);// how far across the card he sits: further right on a narrow card, clear of the text
const HK={};// what's painted now: key, scene, fig, and im (the picture itself)
function hkPaint(k,W,H,acc){
  const dpr=Math.min(2.5,devicePixelRatio||1),w=Math.round(W*dpr),h=Math.round(H*dpr),f=h/k.h,iw=k.w*f,[fx,fy,frx,fry]=k.fig.map(v=>v*f),cx=hkX(W)*dpr,left=cx-fx;
  const ellipse=(c,s,stops)=>{c.save();c.translate(cx,fy);c.scale(frx*s,fry*s);const g=c.createRadialGradient(0,0,0,0,0,1);stops.forEach(([p,col])=>g.addColorStop(p,col));c.fillStyle=g;c.fillRect(-9,-9,18,18);c.restore()};
  const paint=(cv,more)=>{cv.width=w;cv.height=h;const c=cv.getContext("2d",{willReadFrequently:more===scene});c.imageSmoothingQuality="high";c.drawImage(HK.im,left,0,iw,h);more(c)};
  const fade=(c,x0,x1)=>{const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"#000");c.globalCompositeOperation="destination-in";c.fillStyle=g;c.fillRect(0,0,w,h)};
  const scene=c=>{
    c.globalCompositeOperation="color";ellipse(c,1.4,[[0,vxA(acc,0)],[.55,vxA(acc,0)],[1,acc]]);
    c.globalCompositeOperation="source-over";const x0=Math.max(0,Math.floor(left)),d=c.getImageData(x0,0,Math.max(1,Math.min(w-x0,Math.ceil(iw))),h),D=d.data;
    for(let i=0;i<D.length;i+=4){const m=Math.max(D[i],D[i+1],D[i+2]);if(m&&D[i+3]){const q=255/m;D[i]*=q;D[i+1]*=q;D[i+2]*=q}D[i+3]=m*D[i+3]/255}
    c.clearRect(0,0,w,h);c.putImageData(d,x0,0);
    fade(c,left,left+iw*.24);fade(c,left+iw,left+iw*.76);fade(c,w*.22,w*.58)};
  paint(HK.scene,scene);
  paint(HK.fig,c=>{c.globalCompositeOperation="destination-in";ellipse(c,1,[[0,"#000"],[.6,"#000"],[1,"rgba(0,0,0,0)"]])});
}
function startHeroK(){
  const spot=document.getElementById("heroK"),hero=document.getElementById("hero"),dots=document.getElementById("heroCv");
  if(!spot||!hero||!dots||matchMedia("(max-width:700px)").matches)return;
  const K=kartSet(),k=K[K.length-1];
  for(const n of ["scene","fig"])if(!HK[n]){HK[n]=document.createElement("canvas");HK[n].className="hk-"+n;HK[n].setAttribute("aria-hidden","true")}
  if(!HK.im||HK.src!==k.src){HK.src=k.src;HK.key="";HK.ok=false;for(const n of ["scene","fig"])HK[n].classList.remove("on");
    const im=HK.im=new Image();im.src=k.src;im.decode().then(()=>{if(HK.im===im){HK.ok=true;HK.place&&HK.place()}},()=>{})}
  const place=HK.place=()=>{const W=hero.clientWidth,H=hero.clientHeight;if(W<2||H<2||!hero.isConnected)return;
    const f=H/k.h;hero._fig={x:hkX(W),y:k.fig[1]*f,rx:k.fig[2]*f,ry:k.fig[3]*f};
    const acc=vxVar("--red")||"#ffb000",key=[k.src,W,H,acc,devicePixelRatio].join();if(!HK.ok||HK.key===key)return;
    HK.key=key;hkPaint(k,W,H,acc);for(const n of ["scene","fig"])HK[n].classList.add("on")};
  spot.replaceWith(HK.scene);dots.after(HK.fig);
  let first=true,wait=0;const ro=new ResizeObserver(()=>{if(!hero.isConnected)return ro.disconnect();if(first){first=false;return}clearTimeout(wait);wait=setTimeout(place,120)});ro.observe(hero);place();
}
