/* Krishna on Today: his finished picture fills the height of the card, once as the scene around him (melts into the theme) and
   once as just him, the moon and the lotus (solid). The look is in css/hero-krishna-bookshelf.css. Hidden on phones. */
const hkX=W=>W*(W<900?.76:.68);// how far across the card he sits: further right on a narrow card, clear of the text
function startHeroK(){
  const spot=document.getElementById("heroK"),hero=document.getElementById("hero"),dots=document.getElementById("heroCv");
  if(!spot||!hero||!dots||matchMedia("(max-width:700px)").matches)return;
  const K=kartSet(),k=K[K.length-1],[fx,fy,frx,fry]=k.fig;
  const layer=(cls,put)=>{const d=document.createElement("div"),im=new Image();d.className=cls;d.setAttribute("aria-hidden","true");im.alt="";im.draggable=false;im.decoding="async";
    im.onload=()=>d.classList.add("on");im.src=k.src;if(im.complete)d.classList.add("on");d.appendChild(im);put(d);return {d,im}};
  const both=[layer("hk-scene",d=>spot.replaceWith(d)),layer("hk-fig",d=>dots.after(d))];
  const place=()=>{const W=hero.clientWidth,H=hero.clientHeight;if(W<2||H<2)return;
    const f=H/k.h,x=hkX(W),left=x-fx*f,g=hero._fig={x,y:fy*f,rx:frx*f,ry:fry*f};
    for(const {d,im} of both){im.style.cssText=`left:${left}px;top:0;width:${k.w*f}px;height:${H}px`;
      for(const [n,v] of [["--fx",g.x],["--fy",g.y],["--frx",g.rx],["--fry",g.ry]])d.style.setProperty(n,v+"px")}};
  const ro=new ResizeObserver(()=>{if(hero.isConnected)place();else ro.disconnect()});ro.observe(hero);place();
}
