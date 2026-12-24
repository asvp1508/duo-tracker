/* ---------- page scanner: the page lifts off the table ----------
   After a snap the clean page starts out exactly where the paper lies in the camera picture, straightens up to face you,
   then drops onto the pile next to the button. */
const scCss=(q,w,h)=>{const m=scMap(q,w,h).map(v=>+v.toFixed(9));return `matrix3d(${m[0]},${m[3]},0,${m[6]},${m[1]},${m[4]},0,${m[7]},0,0,1,0,${m[2]},${m[5]},0,1)`};
const scBoxQ=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
async function scFly(p,from,box){const im=document.getElementById("scFlyer"),pile=document.getElementById("scPile");if(!im||reduce||document.hidden)return;
  im.src=p.u;try{await im.decode()}catch(e){return}
  const k=Math.min(box.width*.84/p.w,box.height*.8/p.h),w=p.w*k,h=p.h*k,mid=scBoxQ((box.width-w)/2,(box.height-h)/2,w,h),b=pile.getBoundingClientRect(),end=scBoxQ(b.left-box.left,b.top-box.top,b.width,b.height);
  im.style.width=w+"px";im.style.height=h+"px";im.hidden=false;const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,mix=(a,z,t)=>a.map((c,i)=>[c[0]+(z[i][0]-c[0])*t,c[1]+(z[i][1]-c[1])*t]);
  await new Promise(done=>{const t0=performance.now(),stop=setTimeout(done,2500);const go=()=>{const t=performance.now()-t0;if(!im.isConnected||t>1150){clearTimeout(stop);return done()}
    const q=t<480?mix(from,mid,ease(t/480)):t<760?mid:mix(mid,end,ease(Math.min(1,(t-760)/390)));im.style.transform=scCss(q,w,h);im.style.opacity=t<120?t/120:1;requestAnimationFrame(go)};go()});
  im.hidden=true}
