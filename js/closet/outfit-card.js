/* ---------- digital closet: the outfit card ---------- */
const clBtn=(a,t,c,id)=>`<button type="button" class="${c||""}" data-act="${a}"${id?` data-id="${esc(id)}"`:""}>${t}</button>`;
/* one row per piece: tap to keep it while the rest changes */
function clPieces(ids,pinning){const pin=ui.clPin||[];return `<ul class="clpieces">${ids.map(clItem).filter(Boolean).map(x=>{const on=pin.includes(x.id),in_=`<i style="background:${esc((x.c||[])[0]||"#888")}"></i><span class="grow">${esc(clName(x))}</span>`;
  return `<li>${pinning?`<button type="button" data-act="clPin" data-id="${esc(x.id)}" class="${on?"on":""}" aria-pressed="${on}">${in_}<small>${on?"📌 Kept":"Keep"}</small></button>`:`<div>${in_}</div>`}</li>`}).join("")}</ul>`}
const clFitKey=ids=>"f_"+clKeyOf(ids);
const clSaved=()=>clAll("f_").filter(f=>(f.ids||[]).length&&f.ids.every(clItem)).sort((a,b)=>b.t-a.t);
/* what's on the card: a saved outfit you tapped, then the deck, going round */
function clNow(){const D=clDeck(),F=ui.clFront&&ui.clFront.every(clItem)?[ui.clFront]:[],L=[...F,...D],n=L.length?(((ui.clN||0)%L.length)+L.length)%L.length:0;return {L,n,ids:L[n]||null}}
function clAskBtn(){return buddyIds().length&&!chatOff()?clBtn("clAsk",`Ask ${esc(chatWho())}`):""}

function clOutfitCard(){const w=clSky(),day=clDate(),when=clDayNow()==="tm"?"tomorrow":"today",miss=clMissing(),worn=clWore(day);
  const box=(stage,side)=>`<section class="card wide clout">${clSkyBar()}<div class="clgrid"><div class="cldeck${ui.clFresh?" fresh":""}">${stage}</div><div class="clside">${side}</div></div></section>`;
  if(worn.length)return box(`<div class="clcard still">${clFit(worn)}</div>`,`<h2>${when==="today"?"You're wearing this today":"Picked for tomorrow"}</h2><p>${esc(clVerdict(worn,w))}</p>${clPieces(worn)}<div class="row clbtns">${clBtn("clUnwear","Pick another")}${clAskBtn()}</div>`);
  if(miss)return box(`<div class="clcard still">${CL_GHOST}</div>`,clItems().length?`<h2>Almost there</h2><p>Add ${miss} and Duo can start putting outfits together.${clItems().some(x=>x.wash)?" Anything in the wash is left out.":""}</p><div class="row clbtns">${clBtn("clAdd","📷 Add clothes","go")}</div>`
    :`<h2>Snap your clothes once, then swipe outfits</h2><p>Start with a top, a bottom and some shoes. Lay each one flat on a plain bed or floor and take one photo per piece. Duo cuts out the background.</p><p class="mute">You can pick lots of photos at once. Only you can see your closet.</p><div class="row clbtns">${clBtn("clAdd","📷 Add clothes","go")}</div>`);
  const {L,n,ids}=clNow(),k=clFitKey(ids),fav=CL.e[k]&&!CL.e[k].del,pin=(ui.clPin||[]).filter(clItem);
  const cards=[2,1,0].filter(i=>i<L.length).map(i=>`<div class="clcard ${["top","n1","n2"][i]}"${i?' aria-hidden="true"':""}>${clFit(L[(n+i)%L.length])}${i?"":`<b class="clyes" aria-hidden="true">Wear it</b><b class="clno" aria-hidden="true">Next</b>`}</div>`).join("");
  return box(cards,`<h2>An outfit for ${when}</h2><p>${w?esc(clVerdict(ids,w)):"Add the weather and outfits will fit the day."}</p>${clPieces(ids,true)}
   <div class="row clbtns clmain">${clBtn("clBack","↩","clsq")}${clBtn("clThrow","Next","grow","-1")}${clBtn("clThrow","Wear it","go grow","1")}${clBtn("clSave",fav?"♥":"♡","clsq"+(fav?" on":""))}</div>
   <p class="mute clhint">${pin.length?`Keeping ${pin.length===1?esc(clName(clItem(pin[0])).toLowerCase()):pin.length+" pieces"} in every outfit. Tap again to let go.`:"Swipe left for the next one, right to wear it. Tap a piece to keep it and change the rest."}</p>${clAskBtn()?`<div class="row">${clAskBtn()}</div>`:""}`)
   .replace('data-act="clBack"','data-act="clBack" aria-label="Previous outfit"').replace('data-act="clSave"',`data-act="clSave" aria-label="${fav?"Saved. Tap to remove":"Save this outfit"}" aria-pressed="${!!fav}"`)}
