/* ---------- wiring: AI spotter (Dec 24) ---------- */
{const _g=V.gym;V.gym=()=>(peek?"":spCard())+_g()}
Object.assign(ACT,{
  spPick:n=>{ui.spot=n;render()},
  spOpen:n=>spOpen(n),
  spClose:()=>spClose(),
  spDone:()=>spDone(),
  spFix:d=>spFix(d),
  spSkip:()=>spAgain(),
  spRetry:()=>{const n=SP&&SP.name;spClose();spOpen(n)},
  spFlip:()=>{if(!SP||SP.err)return;SP.face=SP.face==="user"?"environment":"user";SP.pts=null;SP.trail=[];spCamGo()},
  spVoice:()=>{const on=!spVoiceOn();lsSet(".spvoice",on);document.getElementById("spVoiceB").setAttribute("aria-pressed",on);if(on)spTalk("Voice on",true);else try{speechSynthesis.cancel()}catch(e){}},
});
/* phones stop the camera and let the screen sleep when you leave the app: bring both back */
document.addEventListener("visibilitychange",()=>{if(!SP||document.hidden)return;spAwake(true);const t=SP.st&&SP.st.getVideoTracks()[0];if(!t||t.readyState==="ended")spCamGo();else SP.video.play().catch(()=>{})});
/* Esc closes it, and the app's one-key shortcuts stay quiet while it's open */
addEventListener("keydown",e=>{if(!SP)return;if(e.key==="Escape")spClose();e.stopPropagation()},true);
/* a new version waits until you're done lifting */
{const _s=liveSafe;liveSafe=function(){return !SP&&_s()}}
