/* ---------- wiring: head control (Dec 24) ---------- */
{const _c=V.cards;V.cards=()=>{const h=_c();if(peek)return h;
  return ui.review?h+(HEAD?"":`<p class="nodhint"><button class="linkb" data-act="nodStart">Hands full? Flip cards with your head</button></p>`):h+nodCard()}}
{const _s=V.study;V.study=()=>_s()+(peek?"":nodCard())}
Object.assign(ACT,{
  nodStart:()=>nodStart(),
  nodStop:()=>nodStop(),
  nodCenter:()=>{if(HEAD)HEAD.G.recenter()},
});
/* the camera is off whenever you're not looking at Duo, and comes back with it */
document.addEventListener("visibilitychange",()=>{const X=HEAD;if(!X)return;
  if(document.hidden){nodCamOff(X);nodScroll(0);X.o={state:"start",scroll:0,down:0,roll:0};X.G.recenter()}else{spAwake(true);nodCam()}});
/* one camera feature at a time */
{const _o=spOpen;spOpen=function(n){nodStop();return _o(n)}}
/* a new version waits until you've stopped */
{const _l=liveSafe;liveSafe=function(){return !HEAD&&_l()}}
