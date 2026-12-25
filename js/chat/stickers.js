/* ---------- stickers and GIFs page ----------
   A sticker message has sk (its code) and the plain emoji as its text, so alerts and older app versions still show something. */
const SK_URL="https://fonts.gstatic.com/s/e/notoemoji/latest/";
function stickerHTML(x){if(!/^[0-9a-f_]{4,40}$/.test(x.sk||""))return esc(x.x);
  return `<picture class="stk"><source media="(prefers-reduced-motion: reduce)" srcset="${SK_URL+x.sk}/emoji.svg"><img src="${SK_URL+x.sk}/512.webp" alt="${esc(x.x)}" width="128" height="128" loading="lazy" decoding="async"></picture>`}
document.addEventListener("error",e=>{const i=e.target,p=i.tagName==="IMG"&&i.closest&&i.closest(".stk");if(p){const s=document.createElement("span");s.className="stkno";s.textContent=i.alt;p.replaceWith(s)}},true);
let trayK="stickers",trayQ="";
function trayOpen(k){trayK=k;trayQ="";
  chatSheet("chatTray","Send a sticker or GIF",`<div class="cptabs" role="tablist">${[["stickers","Stickers"],["gifs","GIFs"]].map(([id,n])=>`<button type="button" role="tab" aria-selected="${id===k}" class="${id===k?"on":""}" data-act="trayOpen" data-id="${id}">${n}</button>`).join("")}</div>${k==="gifs"&&!gifKey()?gifSetup():`<input id="trayQ" type="search" placeholder="Search ${k==="gifs"?"GIFs":"stickers"}" aria-label="Search ${k==="gifs"?"GIFs":"stickers"}" enterkeyhint="search"><div id="trayOut"></div>`}`);
  trayPaint()}
function trayPaint(){const out=document.getElementById("trayOut");if(!out)return;if(trayK==="gifs")return gifFind(trayQ);
  const w=trayQ.trim().toLowerCase().split(/\s+/).filter(Boolean),L=STICKERS.filter(s=>w.every(q=>s[2].includes(q)));
  out.innerHTML=L.length?`<div class="skgrid">${L.map(s=>`<button type="button" data-act="stickerSend" data-id="${s[0]}" aria-label="${s[2].split(" ")[0]}" title="${s[2].split(" ")[0]}">${s[1]}</button>`).join("")}</div><p class="mute">They move once sent. Animated emoji by Google, CC BY 4.0.</p>`:`<p class="mute">No sticker for “${esc(trayQ)}”.</p>`}
document.addEventListener("input",e=>{if(e.target.id==="trayQ"){trayQ=e.target.value;trayPaint()}});
/* a sticker or GIF goes out alone: a half-typed text stays in the box, and a picked effect or time stays for that text */
function traySend(text,o){sheetClose();if(chatSend(text,{...o,r:ui.reply})){ui.reply=null;chatRePaint()}}
function stickerSend(id){const s=STICKERS.find(x=>x[0]===id);if(s)traySend(s[1],{sk:s[0]})}
