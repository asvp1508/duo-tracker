/* ---------- digital closet: laying an outfit out ----------
   Pieces lie on a pale cloth like clothes on a bed. A box is [left, top, width, height] in % of the card, then a tilt. */
const CL_LAY={
  plain:{top:[15,2,70,49,-1.5],bottom:[18,45,54,54,1],feet:[62,73,37,25,-5],extra:[2,69,27,24,5]},
  layer:{top:[1,8,53,43,-3],layer:[43,1,56,51,3],bottom:[8,46,52,53,-1],feet:[60,73,39,25,-5],extra:[64,53,30,19,5]},
  one:{one:[17,2,62,82,0],layer:[45,2,54,52,3],feet:[65,75,33,22,-5],extra:[2,71,27,24,5]}};
const CL_Z=["bottom","feet","one","top","layer","extra"];
function clLaid(ids){const L=ids.map(clItem).filter(Boolean),s=new Set(L.map(clSlot)),B=CL_LAY[s.has("one")?"one":s.has("layer")?"layer":"plain"];
  return L.map(x=>({x,b:s.has("one")&&s.has("layer")&&clSlot(x)==="one"?[1,10,56,78,-2]:B[clSlot(x)]})).filter(o=>o.b).sort((a,b)=>CL_Z.indexOf(clSlot(a.x))-CL_Z.indexOf(clSlot(b.x)))}
function clFit(ids){return `<div class="clfit">${clLaid(ids).map(({x,b})=>{const p=CLP[x.id],st=`left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%;transform:rotate(${b[4]}deg)`;
  return p?`<img src="${p.u}" alt="${esc(clName(x))}" draggable="false" style="${st}">`:`<span class="clwait" style="${st}"></span>`}).join("")}</div>`}

/* the same layout as a photo, for asking your duo in chat */
async function clFitPhoto(ids){const W=900,H=1200,c=clCanvas(W,H),g=c.getContext("2d"),bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#f4efe6");bg.addColorStop(1,"#ddd3c4");g.fillStyle=bg;g.fillRect(0,0,W,H);
  for(const {x,b} of clLaid(ids)){const p=CLP[x.id];if(!p)continue;const im=await clImg(p.u),bw=b[2]/100*W,bh=b[3]/100*H,k=Math.min(bw/p.w,bh/p.h);
    g.save();g.translate((b[0]+b[2]/2)/100*W,(b[1]+b[3]/2)/100*H);g.rotate(b[4]*Math.PI/180);g.drawImage(im,-p.w*k/2,-p.h*k/2,p.w*k,p.h*k);g.restore()}
  const d=c.toDataURL("image/jpeg",.85);return {d,w:W,h:H,u:URL.createObjectURL(dataBlob(d))}}
/* puts it in the chat box, ready for a caption. Nothing goes out until you press Send. */
async function clAsk(ids){if(!buddyIds().length||chatOff()||myLock())return toast(myLock()?"Chat is locked while you study":"Chat isn't available right now");
  if(ids.some(i=>!CLP[i]))return toast("The pictures are still loading. Try again in a second.");
  const p=await clFitPhoto(ids);if(ui.pic&&ui.pic.u)URL.revokeObjectURL(ui.pic.u);ui.pic=p;goTo("chat");chatOpen();const i=document.getElementById("chatIn");if(i)i.focus({preventScroll:true});toast("Your outfit is ready to send. Add a caption if you want.")}

/* dashed outlines shown before there are any clothes */
const CL_GHOST=`<svg class="clghost" viewBox="0 0 300 400" aria-hidden="true"><path d="M112 22 58 48 28 112l36 18 14-26v96h144v-96l14 26 36-18-30-64-54-26c-10 20-66 20-76 0z"/><path d="M88 196h124l16 184h-54l-22-116h-4l-22 116H72z"/><path d="M206 352c18 2 26-8 36-14l10 14c12 8 34 8 38 18v14h-84z"/></svg>`;
