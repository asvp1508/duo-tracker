/* ---------- links in chat: make them tappable, shorten them, draw the preview card ---------- */
const LINK_RE=/https?:\/\/[^\s<>"'`]+/g;
/* trailing punctuation belongs to the sentence, not the link */
const linkTrim=u=>{let s=u.replace(/[.,!?;:…]+$/,"");while(/[)\]]$/.test(s)&&!/[(\[]/.test(s))s=s.slice(0,-1).replace(/[.,!?;:…]+$/,"");return s};
const linkUrl=u=>{try{const x=new URL(u);return /^https?:$/.test(x.protocol)&&x.hostname.includes(".")?x:null}catch(e){return null}};
const linkSite=u=>u.hostname.replace(/^www\./,"");
const linkShort=u=>clip(linkSite(u)+(u.pathname.length>1?u.pathname:""),42);
function chatText(t){
  t=String(t);let out="",at=0;
  for(const m of t.matchAll(LINK_RE)){const s=linkTrim(m[0]),u=linkUrl(s);if(!u)continue;
    out+=esc(t.slice(at,m.index))+`<a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer" title="${esc(clip(s,200))}">${esc(linkShort(u))}</a>`;at=m.index+s.length}
  return out+esc(t.slice(at))}
const linkFirst=t=>{for(const m of String(t||"").matchAll(LINK_RE)){const u=linkUrl(linkTrim(m[0]));if(u)return u}return null};
const linkOnly=t=>{const m=String(t).trim().match(LINK_RE);return !!m&&m.length===1&&linkTrim(m[0])===String(t).trim()};
/* names for links that never get looked up */
const LINK_KNOWN=[[/^docs\.google\.com\/document/,"Google Doc"],[/^docs\.google\.com\/spreadsheets/,"Google Sheet"],[/^docs\.google\.com\/presentation/,"Google Slides"],[/^docs\.google\.com\/forms|^forms\.gle/,"Google Form"],[/^drive\.google\.com/,"Google Drive"],[/^meet\.google\.com/,"Google Meet"],[/^classroom\.google\.com/,"Google Classroom"],[/instructure\.com/,"Canvas"]];
const ytId=u=>{const h=linkSite(u).replace(/^m\./,""),id=h==="youtu.be"?u.pathname.slice(1):h==="youtube.com"?u.searchParams.get("v")||(u.pathname.match(/^\/(?:shorts|live)\/([\w-]+)/)||[])[1]:"";return /^[\w-]{11}$/.test(id||"")?id:""};
/* the sender's app looked the link up and saved title, site and picture (lp), so the other side never has to */
function linkCard(x){
  const u=x.x&&!x.s?linkFirst(x.x):null;if(!u)return "";
  let p=null;for(const c in CHAT){const q=(CHAT[c].lp||{})[x.id];if(q&&q.u===u.href)p=q}
  if(!p&&!linkOnly(x.x)&&!ytId(u))return "";
  const site=linkSite(u),known=(LINK_KNOWN.find(([re])=>re.test(site+u.pathname))||[])[1],yt=ytId(u),img=yt?`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`:p&&/^https:\/\//.test(p.i||"")?p.i:"";
  const title=(p&&String(p.t||""))||known||(yt?"YouTube video":linkShort(u)),sub=(p&&String(p.s||""))||site;
  return `<a class="lcard${img?"":" flat"}" href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">${img?`<img src="${esc(img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:`<i aria-hidden="true">${esc(site[0].toUpperCase())}</i>`}<span><b>${esc(clip(title,110))}</b><small>${esc(clip(sub,40))}</small></span></a>`}
/* a preview picture that won't load: keep the card, drop the picture */
document.addEventListener("error",e=>{const i=e.target;if(i.tagName==="IMG"&&i.closest&&i.closest(".lcard")){i.closest(".lcard").classList.add("flat");i.remove()}},true);
