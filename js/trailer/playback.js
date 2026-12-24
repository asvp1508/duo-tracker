/* ---------- Your trailer: play, pause, skip, sound and save ---------- */
const trMsg=s=>{if(TRP)TRP.el.querySelector(".tr-msg").textContent=s};
function trSilence(){const P=TRP;if(P.src){try{P.src.stop()}catch(e){}P.src=null}}
/* The picture follows the clock and the music starts from the same spot. The recording gets the music even when the speakers are off. */
function trPlay(){const P=TRP;if(P.at>=P.film.total-.05)P.at=0;trSilence();const c=P.buf&&sndCtx();
  if(c){P.gain=c.createGain();P.gain.gain.value=P.mute?0:1;P.gain.connect(c.destination);P.src=c.createBufferSource();P.src.buffer=P.buf;P.src.connect(P.gain);if(P.rec&&P.rec.sound)P.src.connect(P.rec.sound);P.src.start(0,P.at)}
  P.on=true;P.t0=performance.now()-P.at*1000;cancelAnimationFrame(P.raf);P.raf=requestAnimationFrame(trFrame)}
function trFrame(now){const P=TRP;if(!P||!P.on)return;P.at=Math.min(P.film.total,Math.max(0,(now-P.t0)/1000));
  if(P.rec)trMsg(`Saving, ${Math.ceil(P.film.total-P.at)}s left. Keep this open`);
  if(P.at>=P.film.total){P.on=false;trPaint();trSilence();if(P.rec)trSaveDone();return}
  trPaint();P.raf=requestAnimationFrame(trFrame)}
function trPause(){const P=TRP;P.on=false;cancelAnimationFrame(P.raf);trSilence();trPaint()}
function trSeek(t){const P=TRP;P.at=trC(t,0,P.film.total);if(P.on)trPlay();else trPaint()}

function trDo(k){const P=TRP;if(!P)return;
  if(k==="close")trClose();
  else if(k==="mute"){P.mute=!P.mute;lsSet(".trMute",P.mute?1:0);if(P.gain)P.gain.gain.value=P.mute?0:1;trPaint()}
  else if(k==="play"&&!P.rec)P.on?trPause():trPlay();
  else if(k==="shape"&&!P.rec){P.tall=!P.tall;P.file=null;trMsg("");trSize();trPaint()}
  else if(k==="save"){if(P.rec)trSaveStop("");else if(P.file)trGive(P.file);else trSave()}}

async function trSave(){const P=TRP;trPause();P.at=0;trSize(true);let sound=null;
  try{const c=P.buf&&sndCtx();if(c)sound=c.createMediaStreamDestination();P.rec=trRecorder(P.cv,sound);P.rec.sound=sound;P.rec.start()}
  catch(e){P.rec=null;trSize();trPaint();trMsg("This browser can't save videos. Try Chrome");return}
  try{P.wake=await navigator.wakeLock.request("screen")}catch(e){}
  if(TRP===P&&P.rec)trPlay()}
const trFree=P=>{const r=P.rec;P.rec=null;if(P.wake){P.wake.release().catch(()=>{});P.wake=null}return r};
async function trSaveDone(){const P=TRP;trMsg("Finishing the video");let file=null;
  try{await new Promise(r=>setTimeout(r,250));const r=trFree(P);if(!r)return;const b=await r.stop();if(b.size>1000)file=trFile(b,P.k)}catch(e){}
  if(TRP!==P)return;P.file=file;trSize();trPaint();if(!file)return trMsg("The video didn't save. Try again");
  if(trCanShare(file))trMsg("Your video is ready");else{trDownload(file);trMsg("Saved to your downloads")}}
function trSaveStop(msg){const P=TRP,r=trFree(P);if(r)r.stop().catch(()=>{});trPause();trSize();trMsg(msg)}

function trClose(){const P=TRP;if(!P)return;P.live=false;if(P.rec)trSaveStop("");P.on=false;cancelAnimationFrame(P.raf);trSilence();TRP=null;
  removeEventListener("keydown",P.keys);removeEventListener("resize",P.size);document.removeEventListener("visibilitychange",P.hide);
  P.el.remove();document.documentElement.classList.remove("tr-on");if(P.back&&P.back.isConnected)P.back.focus({preventScroll:true})}
