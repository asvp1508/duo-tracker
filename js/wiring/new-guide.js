/* ---------- wiring: new features guide (Dec 24) ---------- */
{const _t=topToday;topToday=()=>nfToday()+_t()}
Object.assign(ACT,{
  nfGo:k=>nfGo(k),nfClose:()=>{nfClose();render()},
  nfStep:d=>{const x=NF_ALL[NF_ALL.indexOf(NF)+(+d)];if(x)return nfGo(x[0]);
    nfClose();render();const left=NF_ALL.length-nfCount();toast(left?`That's the end. ${left} still not seen.`:"You've seen every new feature")},
  nfOff:()=>{S.newOff=1;save();render();toast("Hidden. It's still in Settings, under Help")},
});
{const _r=render;render=function(){_r.apply(this,arguments);if(NF)nfPaint()}}
