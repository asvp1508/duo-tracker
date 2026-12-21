let bloomRAF=0;
/* Krishna-in-the-lotus art. Each set is a list of stages, then the Today picture last. Pictures are his own art cut panel
   by panel at their own resolution (no resizing, no colour or contrast change), shown as real <img> layers so the browser draws
   them at full device sharpness and crossfades them on the GPU. Each entry: size, the lotus base point (bx,by) in its own
   pixels, and u = its pixels per "lotus unit" (the finished open lotus is 770 units wide), so the stages line up.
   Sets: "a" = Arjun's 7-stage sheet (Dec 20), "d" = Durham's 7-stage sheet (Dec 20), "old" = the first 5-stage art.
   In the 7-stage sets u comes from the moon's size, so the moon stays put while the lotus grows under it. Arjun's last
   panel is a wide close-up, so it's shown 1.5x larger: the reveal zooms in on him. */
const KSETS={old:[{src:"img/k-stage1.webp",mt:"22%",w:536,h:361,bx:273,by:290,u:.717},{src:"img/k-stage2.webp",mt:"22%",w:540,h:361,bx:268,by:290,u:.717},
  {src:"img/k-stage3.webp",mt:"22%",w:578,h:361,bx:293,by:298,u:.717},{src:"img/k-stage4.webp",w:830,h:568,bx:408,by:486,u:1.026},
  {src:"img/k-full.webp",w:1500,h:1049,bx:737,by:957,u:1.906},{src:"img/k-hero.webp",w:1000,h:699,bx:491,by:638,u:1.271}],
  d:[{src:"img/kd1.webp",w:556,h:438,bx:279,by:346,u:0.3761},
    {src:"img/kd2.webp",w:554,h:438,bx:279,by:346,u:0.3768},
    {src:"img/kd3.webp",w:556,h:438,bx:278,by:346,u:0.3744},
    {src:"img/kd4.webp",w:416,h:500,bx:223,by:352,u:0.4034},
    {src:"img/kd5.webp",w:415,h:500,bx:222,by:352,u:0.4010},
    {src:"img/kd6.webp",w:415,h:500,bx:222,by:352,u:0.3986},
    {src:"img/kd7.webp",w:416,h:500,bx:222,by:352,u:0.3961},
    {src:"img/kd7.webp",w:416,h:500,bx:222,by:352,u:0.3961}],
  a:[{src:"img/ka1.webp",w:555,h:294,bx:293,by:248,u:0.3448},
    {src:"img/ka2.webp",w:554,h:294,bx:292,by:248,u:0.3448},
    {src:"img/ka3.webp",w:556,h:294,bx:291,by:248,u:0.3448},
    {src:"img/ka4.webp",w:555,h:276,bx:293,by:240,u:0.3473},
    {src:"img/ka5.webp",w:554,h:276,bx:291,by:240,u:0.3399},
    {src:"img/ka6.webp",w:556,h:276,bx:290,by:240,u:0.3399},
    {src:"img/ka7.webp",w:1672,h:365,bx:848,by:348,u:0.5419},
    {src:"img/ka7.webp",w:1672,h:365,bx:848,by:348,u:0.5419}]};
// whose art: Arjun sees his sheet, Durham (both her accounts) sees hers, anyone else keeps the original art
const KWHO={"pathiarjun15@gmail.com":"a","belldurham7@gmail.com":"d","dhiya11dhanya@gmail.com":"d"};
const kartSet=()=>KSETS[KWHO[String(authUser?.email||"").toLowerCase()]||"old"];
// Light themes: turn the picture's black into transparency so it doesn't sit on the page as a dark box (Today only)
function unscreen(src,cb){const im=new Image();im.onload=()=>{try{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d");x.drawImage(im,0,0);
  const d=x.getImageData(0,0,c.width,c.height),D=d.data;for(let j=0;j<D.length;j+=4){const m=Math.max(D[j],D[j+1],D[j+2]);if(!m){D[j+3]=0;continue}const k=255/m;D[j]*=k;D[j+1]*=k;D[j+2]*=k;D[j+3]=m}
  x.putImageData(d,0,0);c.toBlob(b=>cb(b?URL.createObjectURL(b):src),"image/webp",.92)}catch(e){cb(src)}};im.onerror=()=>cb(src);im.src=src}
