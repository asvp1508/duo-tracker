/* ---------- copy text: the screen ----------
   Sits outside the page content, so a sync or a redraw behind it never touches your photo. */
const ctSnapBtn=`<button type="button" class="ctsnap" data-ct="snap" aria-label="Take the photo" disabled></button>`;
function ctCamView(){return `<div class="ctcam"><video id="ctVideo" playsinline muted autoplay></video>
   <div class="cttop"><button type="button" data-ct="close" aria-label="Close">✕</button></div>
   ${CT.camErr?`<div class="ctno"><p role="alert">${esc(CT.camErr)}</p><button type="button" class="go" data-ct="file">Pick a photo</button></div>`:`<p id="ctHint" class="cthint" role="status">Opening the camera…</p>`}
   <div class="ctshoot"><button type="button" data-ct="file">Photos</button>${ctSnapBtn}<span></span></div></div>`}
function ctPhotoView(){const c=CT.c,W=c?c.width:3,H=c?c.height:4;
  return `<div class="cttop"><button type="button" data-ct="close" aria-label="Close">✕</button><h2 class="grow">Copy text</h2><button type="button" data-ct="file">Photos</button><button type="button" data-ct="cam">Camera</button></div>
  <div class="ctsplit"><div class="ctstage">${c?`<div class="ctphoto" id="ctPhoto" style="--ar:${W/H};aspect-ratio:${W}/${H}"><div id="ctPic"></div><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><g id="ctLines"></g><g id="ctPicked"></g></svg><i class="ctsweep"></i></div>`:""}</div><div class="ctpanel" id="ctPanel"></div></div>`}
function ctPaint(){const el=document.getElementById("copytext");if(!el||!CT)return;el.innerHTML=CT.view==="cam"?ctCamView():ctPhotoView();if(CT.view==="cam")return;
  if(CT.c){CT.c.setAttribute("role","img");CT.c.setAttribute("aria-label","Your photo");document.getElementById("ctPic").replaceChildren(CT.c);ctMarks()}ctSay()}
/* the glow behind every line, brighter once it's read */
const ctPath=P=>"M"+P.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L")+"Z";
function ctMarks(){const g=document.getElementById("ctLines");if(!g)return;g.innerHTML=CT.L.map((l,i)=>`<path data-i="${i}" d="${ctPath(ctBit(l,0,1))}"/>`).join("");CT.L.forEach((l,i)=>ctMark(i));ctPicks()}
function ctMark(i){const l=CT.L[i],p=document.querySelector(`#ctLines [data-i="${i}"]`);if(p&&l.read)p.setAttribute("class",l.words.length?"on":"off")}
/* what you picked: one bar per line */
function ctPicks(){const g=document.getElementById("ctPicked"),X=CT;if(!g)return;const B=new Map();document.getElementById("ctPhoto").classList.toggle("picked",X.from!=null);
  if(X.from!=null)for(const w of X.W.slice(X.from,X.to+1)){const b=B.get(w.l);b?(b.a=Math.min(b.a,w.a),b.b=Math.max(b.b,w.b)):B.set(w.l,{a:w.a,b:w.b})}
  g.innerHTML=[...B].map(([l,z])=>`<path d="${ctPath(ctBit(l,z.a,z.b))}"/>`).join("")}
const ctNow=()=>CT.from==null?ctText(CT.W):ctText(CT.W,CT.from,CT.to);
/* the words and buttons next to the photo */
function ctSay(){const el=document.getElementById("ctPanel"),X=CT;if(!el||!X)return;const ph=document.getElementById("ctPhoto");if(ph)ph.dataset.st=X.st;
  if(X.st==="get"||X.st==="look"||X.st==="read"){const n=X.L.filter(l=>l.read).length,first=X.st==="get"&&X.part<1,t=first?"Getting the reader ready":X.st==="read"?`Reading line ${Math.min(n+1,X.L.length)} of ${X.L.length}`:"Looking for words",v=X.st==="read"?n/X.L.length:first?X.part:0;
    if(!el.querySelector(".ctbar"))el.innerHTML=`<div class="ctwait"><b role="status"></b><div class="ctbar"><i></i></div><p class="mute">This part only downloads once (about 15 MB). Your photo stays on this device.</p></div>`;
    const b=el.querySelector("b");if(b.textContent!==t)b.textContent=t;el.querySelector("i").style.transform=`scaleX(${v})`;el.querySelector("p").hidden=!first;return}
  if(X.st==="err"||X.st==="none"){el.innerHTML=`<div class="ctwait"><b role="alert">${X.st==="none"?"No words found":"That didn't work"}</b><p class="mute">${X.st==="none"?"Try getting closer, or find better light.":esc(X.err)}</p><div class="row">${X.st==="err"&&X.c?`<button type="button" class="go" data-ct="again">Try again</button>`:""}<button type="button" data-ct="cam">New photo</button></div></div>`;return}
  const n=X.from==null?0:X.to-X.from+1;
  el.innerHTML=`<div class="cthead"><p class="mute grow">${n?`${n} word${n===1?"":"s"} picked`:"Tap a word or drag across the photo to pick just a part."}</p>${n?`<button type="button" data-ct="all">Use all</button>`:""}</div>
   <textarea id="ctText" aria-label="The words from your photo. You can fix them here" spellcheck="false"></textarea>
   <div class="ctbtns"><button type="button" class="go" data-ct="copy">${n?"Copy picked words":"Copy all"}</button>${navigator.share?`<button type="button" data-ct="share">Share</button>`:""}</div>`;
  el.querySelector("textarea").value=X.edit!=null&&!n?X.edit:ctNow()}
function ctOpen(){if(!me||!rlOpen||loading||CT)return;CT={view:"cam",L:[],W:[],from:null,to:null,st:"get",part:0,edit:null};
  const el=document.createElement("div");el.id="copytext";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Copy text from a photo");
  document.body.appendChild(el);document.body.classList.add("copying");document.querySelector(".app").inert=true;ctCamGo();ctReader().catch(()=>{}) /* a head start while you aim */}
function ctCamGo(){Object.assign(CT,{view:"cam",camErr:"",run:(CT.run||0)+1,c:null,L:[],W:[]});ctPaint();ctCamStart()}
function ctClose(){if(!CT)return;ctCamStop();ctReaderStop();CT=null;document.getElementById("copytext")?.remove();document.body.classList.remove("copying");document.querySelector(".app").inert=false;document.querySelector('[data-act="copytext"]')?.focus({preventScroll:true})}
