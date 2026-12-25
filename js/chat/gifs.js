/* ---------- GIFs (GIPHY) ----------
   Needs a free GIPHY key, 100 searches an hour. GIPHY wants the browser to ask directly, so the key lives in the app data of
   whoever added it (S.gifKey) and both of us use it, like the call relay key. It is never in this public code.
   A message only stores the GIF's address and size, nothing goes into Firebase storage. */
const GIF_HOST=/^https:\/\/(media\d*|i)\.giphy\.com\/\S{5,500}$/,GIF_KEY=/^[A-Za-z0-9]{20,64}$/;
const gifKey=()=>[S.gifKey,...buddyIds().map(b=>buddies[b]&&buddies[b].gifKey)].find(k=>GIF_KEY.test(k||""))||"";
const gifSetup=()=>`<div class="gifset"><p>GIF search needs a free key from GIPHY. One of you does this once and it works for both.</p><ol><li>Make an account at <a href="https://developers.giphy.com/dashboard/" target="_blank" rel="noopener">developers.giphy.com/dashboard</a></li><li>Tap <b>Create an API Key</b>, pick <b>API</b>, and name it Duo</li><li>Copy the key and paste it here</li></ol><input id="gifK" placeholder="Paste the key" aria-label="GIPHY key" autocapitalize="off" spellcheck="false"><button type="button" class="go" data-act="gifSave">Save key</button><p class="mute" id="gifErr"></p></div>`;
async function gifAsk(key,q){
  const u="https://api.giphy.com/v1/gifs/"+(q?"search":"trending")+"?api_key="+encodeURIComponent(key)+"&limit=24&rating=pg-13"+(q?"&q="+encodeURIComponent(q.slice(0,50)):"");
  let r;try{r=await fetch(u,{credentials:"omit"})}catch(e){throw new Error("Couldn't reach GIPHY. Some school networks block it.")}
  if(r.status===401||r.status===403)throw new Error("GIPHY says that key isn't right.");if(r.status===429)throw new Error("That's all the GIF searches for this hour. Try again soon.");if(!r.ok)throw new Error("GIPHY isn't answering right now.");
  return ((await r.json()).data||[]).map(g=>{const im=g.images||{},s=im.fixed_width||{},b=im.downsized&&im.downsized.url?im.downsized:s;return {s:s.webp||s.url,u:b.url,w:+b.width||+s.width||4,h:+b.height||+s.height||3,a:clip(g.title||"GIF",80)}}).filter(g=>GIF_HOST.test(g.s||"")&&GIF_HOST.test(g.u||""))}
let gifT=0,gifN=0,gifL=[];const gifHad={};
function gifFind(q){
  q=q.trim();clearTimeout(gifT);const n=++gifN,show=L=>{const out=document.getElementById("trayOut");if(n!==gifN||!out)return;gifL=L;
    out.innerHTML=(L.length?`<div class="gifgrid">${L.map((g,i)=>`<button type="button" data-act="gifSend" data-id="${i}" style="aspect-ratio:${(g.w/g.h).toFixed(3)}" aria-label="${esc(g.a)}"><img src="${esc(g.s)}" alt="" loading="lazy"></button>`).join("")}</div>`:`<p class="mute">No GIFs for “${esc(q)}”.</p>`)+`<p class="mute gifby">Powered by GIPHY</p>`};
  if(gifHad[q])return show(gifHad[q]);
  gifT=setTimeout(async()=>{try{show(gifHad[q]=await gifAsk(gifKey(),q))}catch(e){const out=document.getElementById("trayOut");if(n===gifN&&out)out.innerHTML=`<p class="mute">${esc(e.message)}</p>`+(/key/.test(e.message)?gifSetup():"")}},q?450:0)}
function gifSend(i){const g=gifL[+i];if(g)traySend("",{g:{u:g.u,w:g.w,h:g.h,a:g.a}})}
async function gifSave(){
  const i=document.getElementById("gifK"),er=document.getElementById("gifErr"),k=i?i.value.trim():"";if(!GIF_KEY.test(k)){er.textContent="That doesn't look like a GIPHY key. It's one long word of letters and numbers.";return}
  er.textContent="Checking…";try{gifHad[""]=await gifAsk(k,"")}catch(e){er.textContent=e.message;return}
  change(()=>{S.gifKey=k},"GIFs are on for both of you");trayOpen("gifs")}
function gifHTML(x){const g=x.g||{};if(!GIF_HOST.test(g.u||""))return "";const r=Math.max(.5,Math.min(2.4,(+g.w||4)/(+g.h||3)));
  return `<span class="pic gif" style="aspect-ratio:${r.toFixed(3)}"><img src="${esc(g.u)}" alt="${esc(g.a||"GIF")}" loading="lazy" decoding="async"></span>`}
