/* ---------- theme from a photo ----------
   Snap or pick a picture and its colours fill in the "Make your own" editor, live, before anything is saved. The photo
   lives only in ui.themeDraft.photo {d, mixes, i}: Use my theme keeps the three colours and the picture is dropped. */
let photoThemeRun=0;
async function photoThemePick(file){if(!file)return;const run=++photoThemeRun;
  try{const {d}=await picShrink(file,320,12e4),im=await createImageBitmap(dataBlob(d)),c=document.createElement("canvas"),k=Math.min(1,96/Math.max(im.width,im.height));
    c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0,c.width,c.height);im.close();
    const mixes=photoMixes(g.getImageData(0,0,c.width,c.height).data);
    if(run!==photoThemeRun||tab!=="settings"||peek)return;
    ui.themeDraft={...mixes[0],photo:{d,mixes,i:0}};render();setTimeout(()=>document.querySelector(".tmaker")?.scrollIntoView({block:"nearest",behavior:"smooth"}),50)}
  catch(e){if(run===photoThemeRun)toast(/heic|heif/i.test(file.type+file.name)?"This browser can't open HEIC photos. Try it on your phone, or save it as JPG first.":"Couldn't open that photo. Try a different one.")}}
const photoThemeTile=()=>`<button class="tile tm-new" data-act="ptPick"><b>From a photo</b><span class="pt-ic" aria-hidden="true">📷</span><span class="mute" style="font-size:12px">A sunset, a shirt, anything</span></button>`;
function photoThemeMixes(){const p=ui.themeDraft&&ui.themeDraft.photo;if(!p)return "";
  return `<div class="pt-box"><img src="${p.d}" alt="Your photo"><div class="pt-side"><b>Colours from your photo</b><span class="mute">${p.mixes.length>1?"Tap the mix you like. ":""}The photo itself isn't saved.</span><div class="pt-mixes" role="group" aria-label="Colour mixes">${p.mixes.map((m,i)=>`<button type="button" data-act="ptMix" data-id="${i}" aria-pressed="${p.i===i}" aria-label="Mix ${i+1}">${[m.bg,m.acc,m.acc2].map(c=>`<i style="background:${c}"></i>`).join("")}</button>`).join("")}</div><div class="row"><button type="button" class="go" data-act="tmSave">Use it</button><button type="button" data-act="ptPick">Different photo</button></div></div></div>`}
