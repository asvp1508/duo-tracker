/* ---------- wiring: new features guide (Dec 24) ---------- */
{const _t=topToday;topToday=()=>nfToday()+_t()}
Object.assign(ACT,{
  nfGo:k=>nfGo(k),nfClose:()=>{nfClose();render()},
  nfStep:d=>{const x=NF_ALL[NF_ALL.indexOf(NF)+(+d)];if(x)return nfGo(x[0]);
    nfClose();render();const left=NF_ALL.length-nfCount();toast(left?`That's the end. ${left} still not seen.`:"You've seen every new feature. Tap the bell to play it again")},
  nfOff:()=>{S.newOff=1;save();render();toast("Hidden. Tap the bell to play it any time")},
});
{const _r=render;render=function(){_r.apply(this,arguments);if(NF)nfPaint()}}
/* the bell is on every tab, on phone and laptop, so the guide can always be played from there */
{const _n=notifPanel;notifPanel=function(){_n.apply(this,arguments);const f=document.querySelector("#notif .nfoot");
  if(f)f.insertAdjacentHTML("beforebegin",`<div class="row nfbell"><span class="grow"><b>Guide to the new features</b><br><span class="mute">Play it as many times as you want.</span></span><button class="go" data-act="nfOpen">Play</button></div>`)}}
ACT.nfOpen=()=>{ui.notifOpen=false;notifPanel();newsSheet()};
/* the features guide points at things inside the open chat */
{const was=nfGo;nfGo=k=>{const x=nfFind(k);if(x&&x[1]==="chat"&&!ui.chatOpen){goTo("chat");chatOpen()}was(k)}}
