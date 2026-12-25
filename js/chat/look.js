/* ---------- chat look: wallpaper, bubble colors, font ----------
   Just for me: S.cl = {w wallpaper, m my bubbles, t their bubbles, f font}, synced to my devices.
   A photo wallpaper stays on this device only (localStorage .chatwall), shrunk to ≤300 KB. */
const LK=()=>S.cl||{};
let wallUrl="",wallWho="";
function wallPhoto(){if(wallWho!==me){wallWho=me;wallUrl="";const d=lsGet(".chatwall","");if(/^data:image\/jpeg;base64,/.test(d))wallUrl=URL.createObjectURL(dataBlob(d))}return wallUrl}
const wallCss=()=>{const w=LK().w;if(w==="photo")return wallPhoto()?`linear-gradient(rgba(6,8,14,.38),rgba(6,8,14,.38)),url(${wallPhoto()}) center/cover`:"";return (WALLS[w]||["",""])[1]};
/* dark or white letters, whichever reads better on that color */
const bubInk=h=>{const c=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4}),l=.2126*c[0]+.7152*c[1]+.0722*c[2];return 1.05/(l+.05)>=3.6?"#fff":"#10131a"};
function lookStyle(){
  const c=LK(),f=FONTS[c.f],w=wallCss(),o=[];if(f&&f[2])lookFont(f[2]);
  if(w)o.push("--cw:"+w);if(f&&f[1])o.push("--cf:"+f[1]);
  if(BUBS[c.m])o.push("--cm:"+BUBS[c.m],"--cmi:"+bubInk(BUBS[c.m]));if(BUBS[c.t])o.push("--ct:"+BUBS[c.t],"--cti:"+bubInk(BUBS[c.t]));
  return o.join(";")}
const lookClass=()=>{const c=LK(),f=FONTS[c.f];return (wallCss()?" ck-w":"")+(f&&f[1]?" ck-f ck-"+c.f:"")+(BUBS[c.m]?" ck-m":"")+(BUBS[c.t]?" ck-t":"")};
function lookFont(q){const id="cf-"+q.split(":")[0];if(document.getElementById(id))return;const l=document.createElement("link");l.id=id;l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family="+q+"&display=swap";document.head.appendChild(l)}
const lookDots=k=>`<div class="lkrow"><button type="button" class="lkdot none${BUBS[LK()[k]]?"":" on"}" data-act="lookSet" data-id="${k}:" aria-label="Theme color" title="Theme color">Auto</button>${Object.entries(BUBS).map(([n,c])=>`<button type="button" class="lkdot${LK()[k]===n?" on":""}" style="background:${c}" data-act="lookSet" data-id="${k}:${n}" aria-label="${n}" title="${n}" aria-pressed="${LK()[k]===n}"></button>`).join("")}</div>`;
function lookHTML(){const c=LK();Object.values(FONTS).forEach(f=>{if(f[2])lookFont(f[2])});
  return `<div class="chat lkdemo${lookClass()}" style="${lookStyle()}"><div class="chatlog"><div class="msg"><div class="brow"><span class="bub"><span class="bt">did you finish the lab?</span></span></div></div><div class="msg me"><div class="brow"><span class="bub"><span class="bt">almost, one graph left</span></span></div><small class="mt">9:41 PM · Seen</small></div></div></div>
  <h3>Wallpaper</h3><div class="lkwalls">${Object.entries(WALLS).map(([k,[n,css]])=>`<button type="button" class="${(WALLS[c.w]||c.w==="photo"?c.w:"none")===k?"on":""}" style="background:${css||"var(--bg)"}" data-act="lookSet" data-id="w:${k}">${n}</button>`).join("")}<label class="${c.w==="photo"?"on":""}"${wallPhoto()?` style="background:linear-gradient(rgba(0,0,0,.4),rgba(0,0,0,.4)),url(${wallPhoto()}) center/cover"`:""}>Your photo<input type="file" id="lkPhoto" accept="image/*"></label></div>
  <h3>Your bubbles</h3>${lookDots("m")}<h3>${esc(capW())}'s bubbles</h3>${lookDots("t")}
  <h3>Font</h3><div class="lkfonts">${Object.entries(FONTS).map(([k,[n,f]])=>`<button type="button" class="${(FONTS[c.f]?c.f:"none")===k?"on":""}" style="${f?"font-family:"+f:""}" data-act="lookSet" data-id="f:${k}">${n}</button>`).join("")}</div>
  <p class="mute">Only you see this look. A photo wallpaper stays on this device.</p>
  <h3>Link previews</h3><label class="lkchk"><input type="checkbox" id="lkPrev"${S.lpOff?"":" checked"}><span>Show the title and picture of links I send<small>Looks the link up with noembed.com or microlink.io. Private-looking links (Google Docs, Drive, Canvas) are never sent there.</small></span></label>
  <div class="lkclear"><button type="button" data-act="chatClear">Clear chat…</button></div>`}
function lookRe(){const b=document.getElementById("cpBody"),f=b&&b.closest("form"),y=f?f.scrollTop:0;if(b&&document.querySelector("#chatPanel .lkdemo")){b.innerHTML=lookHTML();f.scrollTop=y}}
function lookSet(v){const[k,x]=v.split(":");if(!["w","m","t","f"].includes(k))return;change(()=>{S.cl={...LK(),[k]:x==="none"?"":x}});lookRe()}
document.addEventListener("change",async e=>{
  if(e.target.id==="lkPrev"){const on=e.target.checked;change(()=>{S.lpOff=!on});return}
  if(e.target.id!=="lkPhoto")return;const f=e.target.files&&e.target.files[0];if(!f)return;
  try{const p=await picShrink(f,1400,300e3);lsSet(".chatwall",p.d);if(lsGet(".chatwall","")!==p.d)throw new Error("full");if(wallUrl)URL.revokeObjectURL(wallUrl);wallWho="";lookSet("w:photo")}
  catch(x){toast(x.message==="full"?"This device is out of space for a wallpaper.":"Couldn't open that photo. Try a different one.")}});
