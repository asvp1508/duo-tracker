/* ---------- wiring: letters to future me, on the Reflect tab (Dec 24), and keeping the old one-line entries (year-lines.js) ---------- */
{const _v=V.reflect;V.reflect=()=>_v()+flCard()}
{const _l=rfLoad;rfLoad=()=>{_l();pvLoad();ylLoad();ui.flShow="";ui.flNew=false}}
{const _l=rfListen;rfListen=()=>{const a=_l(),b=pvListen(),c=ylListen();return()=>{a();b();c()}}}
/* Today only says something is waiting, never what it says */
function pvToday(){if(peek||lsGet(".pvNo","")===today())return "";const l=flReady().length;if(!l)return "";
  return `<div class="card wide row pvtoday"><span class="grow">💌 ${l>1?l+" letters":"A letter"} from past you ${l>1?"are":"is"} ready to open.</span><button class="go" data-act="pvGo">Look</button><button data-act="pvNo">Not today</button></div>`}
{const _lo=lowToday;lowToday=()=>pvToday()+_lo()}
Object.assign(ACT,{
  pvGo:()=>{goTo("reflect");const el=document.querySelector("#main .futureletters");if(el)el.scrollIntoView({block:"start"})},
  pvNo:()=>{lsSet(".pvNo",today());render()},
  pvDel:id=>{const x=PV.e[id];if(!x||!confirm(x.read?"Delete this letter for good?":"Delete this letter without reading it? This can't be undone."))return;pvDel(id);render();toast("Deleted")},
  flNew:()=>{ui.flNew=true;render();document.querySelector('[data-form="letter"] textarea')?.focus()},flOpen,flFix,
});
Object.assign(FORMS,{letter:flSave});
setInterval(()=>{if(Object.keys(PV.dirty).length)pvFlush();ylFlush()},6e4);
