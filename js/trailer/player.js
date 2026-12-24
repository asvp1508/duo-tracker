/* ---------- Your trailer: the player ----------
   trOpen("2026-12") plays that month full screen. TRP is the one that's open. */
let TRP=null;
const TR_IC={play:'<path d="M8 5v14l11-7z"/>',pause:'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>',on:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',off:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'};
const trIcon=k=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${TR_IC[k]}</svg>`;

async function trOpen(k){
  if(TRP||!me)return;const D=trData(k);if(!D.ready)return toast("Not enough logged in "+trWord(k)+" for a trailer yet");
  const film=trBuild(D),el=document.createElement("div");el.id="trailer";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",trWord(k)+" trailer");el.tabIndex=-1;
  el.innerHTML=`<div class="tr-stage"><canvas></canvas></div><button class="tr-x" data-tr="close" aria-label="Close">✕</button>
   <div class="tr-bar"><input type="range" min="0" max="${film.total}" step="0.05" value="0" aria-label="Where you are in the trailer">
   <div class="tr-ctl"><button data-tr="play" aria-label="Pause"></button><button data-tr="mute"></button><button data-tr="shape"></button><span class="tr-msg" role="status"></span><button class="go" data-tr="save">Save video</button></div></div>`;
  const back=document.activeElement;document.body.appendChild(el);document.documentElement.classList.add("tr-on");
  const P=TRP={k,film,el,cv:el.querySelector("canvas"),at:0,t0:0,on:false,raf:0,tall:innerHeight>innerWidth,mute:lsGet(".trMute",0)===1,buf:null,src:null,rec:null,file:null,back,live:true};
  el.addEventListener("click",e=>{const b=e.target.closest("[data-tr]");if(b)trDo(b.dataset.tr);else if(e.target===P.cv)trDo("play")});
  el.querySelector("input").addEventListener("input",e=>{if(P.rec)return;trSeek(+e.target.value)});
  P.keys=e=>{if(e.key==="Escape"){e.preventDefault();trDo("close")}else if(e.key===" "&&!e.target.closest("button")){e.preventDefault();trDo("play")}else if(/^Arrow(Left|Right)$/.test(e.key)&&!P.rec&&!e.target.matches("input"))trSeek(P.at+(e.key==="ArrowRight"?TR_BAR:-TR_BAR))
    else if(e.key==="Tab"){const L=[...el.querySelectorAll("button:not(:disabled),input:not(:disabled)")],i=L.indexOf(document.activeElement),j=e.shiftKey?i-1:i+1;if(j<0||j>=L.length||i<0){e.preventDefault();L[(j+L.length)%L.length].focus()}}};
  P.size=()=>{if(!P.rec)trSize()};P.hide=()=>{if(!document.hidden)return;if(P.rec)trSaveStop("Saving stopped because you left this screen");else trPause()};
  addEventListener("keydown",P.keys);addEventListener("resize",P.size);document.addEventListener("visibilitychange",P.hide);
  el.focus();sndCtx();trSize();trPaint();trMsg("Getting the music ready");
  try{await Promise.all([document.fonts.load("800 80px Manrope"),document.fonts.load("600 40px Manrope")])}catch(e){}
  try{P.buf=await trScore(film)}catch(e){}
  if(!P.live)return;trMsg("");if(reduce){P.at=film.total;trPaint()}else trPlay()}

/* As sharp as the screen, up to full film size. Recording always uses the full size. */
function trSize(full){const P=TRP,W=P.tall?1080:1920,H=P.tall?1920:1080,box=P.el.querySelector(".tr-stage"),fit=Math.min(box.clientWidth/W,box.clientHeight/H),s=full?1:Math.min(1,fit*Math.min(devicePixelRatio||1,vxWeak()?1.5:2));
  P.cv.width=Math.round(W*s/2)*2;P.cv.height=Math.round(H*s/2)*2;P.cv.style.width=Math.floor(W*fit)+"px";P.cv.style.height=Math.floor(H*fit)+"px";trDraw(P.cv,P.film,P.at)}
function trPaint(){const P=TRP,q=s=>P.el.querySelector(s),ended=P.at>=P.film.total;trDraw(P.cv,P.film,P.at);
  const r=q("input");r.value=P.at;r.style.setProperty("--p",P.at/P.film.total*100+"%");r.disabled=!!P.rec;
  const key=[P.on,ended,P.mute,P.tall,!!P.rec,!!P.file].join();if(P.key===key)return;P.key=key;
  const set=(k,h,l,off)=>{const b=q(`[data-tr=${k}]`);b.innerHTML=h;b.setAttribute("aria-label",l);b.disabled=!!off};
  set("play",trIcon(P.on?"pause":"play"),P.on?"Pause":ended?"Play again":"Play",P.rec);set("mute",trIcon(P.mute?"off":"on"),P.mute?"Turn sound on":"Turn sound off");
  set("shape",P.tall?"Tall":"Wide",P.tall?"Tall, for phones. Switch to wide":"Wide, for laptops. Switch to tall",P.rec);
  const n=P.file&&trCanShare(P.file)?"Share or save":P.file?"Download again":"Save video";set("save",P.rec?"Cancel":n,P.rec?"Cancel saving":n);q("[data-tr=save]").hidden=!trType()}
