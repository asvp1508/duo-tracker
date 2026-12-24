/* ---------- one second a day: what each frame of the movie looks like ---------- */
/* the movie is tall or wide, whichever most of the clips are */
function frSize(days){const tall=days.filter(d=>SEC.m[d].h>=SEC.m[d].w).length*2>=days.length;return tall?{W:720,H:1280}:{W:1280,H:720}}
const frFont=(g,px,w=800)=>{g.font=w+" "+px+"px Manrope,system-ui,sans-serif"};
const frSmall=document.createElement("canvas");
function frPut(g,src,w,h,W,H,fill){const k=(fill?Math.max:Math.min)(W/w,H/h),dw=w*k,dh=h*k;g.drawImage(src,(W-dw)/2,(H-dh)/2,dw,dh)}
/* A clip that's shaped like the movie fills it. One filmed the other way sits whole in the middle, over a soft copy of itself
   (made tiny and stretched, which is a blur that costs nothing). */
function frClip(g,v,W,H,day){
  const w=v.videoWidth,h=v.videoHeight;g.globalAlpha=1;
  if(w&&h){
    if((w>h)===(W>H)||w===h&&W===H)frPut(g,v,w,h,W,H,true);
    else{const c=frSmall;c.width=W/40;c.height=H/40;const x=c.getContext("2d");frPut(x,v,w,h,c.width,c.height,true);x.fillStyle="rgba(0,0,0,.5)";x.fillRect(0,0,c.width,c.height);
      g.imageSmoothingEnabled=true;g.drawImage(c,0,0,W,H);frPut(g,v,w,h,W,H,false)}}
  frDate(g,W,H,day)}
function frDate(g,W,H,day){const m=Math.min(W,H),x=m*.06,y=H-m*.075,t=parseD(day).toLocaleDateString(undefined,{month:"short",day:"numeric"});
  g.save();g.textAlign="left";g.textBaseline="alphabetic";g.shadowColor="rgba(0,0,0,.65)";g.shadowBlur=m*.02;g.fillStyle="#fff";frFont(g,m*.062);g.fillText(t,x,y);g.restore()}
/* opening: the first second, dark, with the year over it */
function frTitle(g,v,W,H,title,sub,k){const m=Math.min(W,H);g.globalAlpha=1;g.fillStyle="#000";g.fillRect(0,0,W,H);
  if(v&&v.videoWidth){g.globalAlpha=.35;frPut(g,v,v.videoWidth,v.videoHeight,W,H,true)}
  g.globalAlpha=Math.min(1,k*3);g.fillStyle="#fff";g.textAlign="center";g.textBaseline="middle";let px=m*.26;frFont(g,px);const tw=g.measureText(title).width;if(tw>W*.84){px*=W*.84/tw;frFont(g,px)}
  g.fillText(title,W/2,H/2-m*.02);frFont(g,m*.045,600);g.fillText(sub,W/2,H/2+px*.62+m*.03);g.globalAlpha=1}
function frFade(g,W,H,k){g.globalAlpha=Math.min(1,Math.max(0,k));g.fillStyle="#000";g.fillRect(0,0,W,H);g.globalAlpha=1}
