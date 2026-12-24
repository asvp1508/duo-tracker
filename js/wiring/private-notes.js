/* ---------- wiring: worry box and letters to future me, on the Reflect tab (Dec 24) ---------- */
{const _v=V.reflect;V.reflect=()=>_v()+wbCard()+flCard()}
{const _l=rfLoad;rfLoad=()=>{_l();pvLoad();ui.wbOpen=ui.flShow="";ui.flNew=false}}
{const _l=rfListen;rfListen=()=>{const a=_l(),b=pvListen();return()=>{a();b()}}}
/* Today only says something is waiting, never what it says */
function pvToday(){if(peek||lsGet(".pvNo","")===today())return "";const w=wbDue().length,l=flReady().length;if(!w&&!l)return "";
  const parts=[l?`💌 ${l>1?l+" letters":"A letter"} from past you ${l>1?"are":"is"} ready to open.`:"",w?`🔒 ${w>1?w+" worries are":"A worry is"} ready to check.`:""].filter(Boolean);
  return `<div class="card wide row pvtoday"><span class="grow">${parts.join("<br>")}</span><button class="go" data-act="pvGo" data-id="${l?"futureletters":"worrybox"}">Look</button><button data-act="pvNo">Not today</button></div>`}
{const _lo=lowToday;lowToday=()=>pvToday()+_lo()}
Object.assign(ACT,{
  pvGo:c=>{goTo("reflect");const el=document.querySelector("#main ."+c);if(el)el.scrollIntoView({block:"start"})},
  pvNo:()=>{lsSet(".pvNo",today());render()},
  pvDel:id=>{const x=PV.e[id];if(!x||!confirm(x.k==="letter"?(x.read?"Delete this letter for good?":"Delete this letter without reading it? This can't be undone."):"Delete this worry for good?"))return;pvDel(id);render();toast("Deleted")},
  wbOut,wbLater,wbEarly:id=>{ui.wbOpen=id;render();document.querySelector(".wbask")?.scrollIntoView({block:"center"})},
  flNew:()=>{ui.flNew=true;render();document.querySelector('[data-form="letter"] textarea')?.focus()},flOpen,flFix,
});
Object.assign(FORMS,{worry:wbSave,letter:flSave});
setInterval(()=>{if(Object.keys(PV.dirty).length)pvFlush()},6e4);
