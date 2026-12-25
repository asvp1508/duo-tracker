/* ---------- wiring: screen time swap (js/screen/, Dec 24) ---------- */
{const _go=V.goals;V.goals=()=>_go()+scCard()}
{const _lo=lowToday;lowToday=()=>_lo()+scToday()}
{const _cc=coContext;coContext=function(lite){const C=_cc(lite),s=scCoach();if(s)C.screenTimeSwap=s;return C}}
CSVS.screen=["Screen time",()=>[["date","minutes scrolled","limit","minutes saved","goal"],...Object.entries(scOf(S).log).sort().map(([d,e])=>[d,e.m,e.l,scSaved(e),(scGoal(e.g)||{}).title||""])]];
/* The file box sits outside the page content, so a redraw while the photo picker is open can't lose the pick. */
const scFile=document.createElement("input");
Object.assign(scFile,{type:"file",accept:"image/*",multiple:true,hidden:true,id:"scFile"});document.body.appendChild(scFile);
scFile.addEventListener("change",()=>{const L=[...scFile.files];scFile.value="";scPick(L)});
document.addEventListener("change",e=>{if(e.target.matches&&e.target.matches('.scset [name="g"]'))scNewG=e.target.value});
Object.assign(ACT,{
  scDay:d=>{if(scCanLog(d)){scSel=d;render()}},
  scPick:()=>scFile.click(),
  scRetry:()=>{if(SC_&&SC_.pics)scGo(SC_)},
  scCancel:()=>{SC_=null;render()},
  scApp:(i,el)=>{const a=SC_&&SC_.apps&&SC_.apps[+i];if(a){a.on=el.checked;render()}},
  scClear:d=>{SC_=null;change(()=>scDrop(d),"Cleared "+niceDate(d))},
  scOff:()=>{SC_=null;change(()=>{S.scr={...scOf(S),limit:0}},"Screen time swap is off. Your goal keeps what you saved.")},
  scSkip:()=>{lsSet(".scNo",scYest());render()},
  scOpen:()=>{scSel=scYest();goTo("goals");setTimeout(()=>{const el=document.querySelector(".sclog");if(el)el.scrollIntoView({block:"center"})},60)},
});
FORMS.scSet=f=>{const l=scMin(f),t=String(f.title||"").trim().slice(0,80),h=+f.hrs;
  if(l<1||l>1439)return toast("Set a limit between 1 minute and 23h 59m");
  if(f.g==="new"&&(!t||!(h>0)))return toast("Name the new goal and how many hours you want");
  if(f.g!=="new"&&!scGoal(f.g))return toast("Pick a goal first");
  scNewG="";change(()=>{let g=f.g;if(g==="new"){g=uid();S.goals.push({id:g,title:t,cur:0,target:h,unit:"hours",due:""})}S.scr={...scOf(S),limit:l,g}},"Limit set to "+scDur(l)+" a day")};
FORMS.scLog=f=>{const d=f.d,m=scMin(f);if(!scOf(S).limit||!scCanLog(d))return toast("That day can't be logged anymore");
  if(String(f.h||"")===""&&String(f.m||"")==="")return toast("Type how long you scrolled. Put 0 if you didn't.");
  if(m<0||m>1440)return toast("A day only has 24 hours");
  if(SC_&&SC_.d===d){if(SC_.st==="ok")scRemember(SC_);SC_=null}
  scSel="";let e;change(()=>{e=scPut(d,m)});const s=scSaved(e),g=scGoal(e.g);
  toast(s?scDur(s)+" saved"+(g?" for "+g.title:""):m>e.l?scDur(m-e.l)+" over your limit. Nothing banked for that day.":"Right on your limit",true);
  if(s)burst(document.querySelector(".sccard .big")||document.querySelector("#main .card"),false)};
/* a picture or picked day from one account never shows on another */
{const _r=render;let who="";render=function(){if(me!==who){who=me;SC_=null;scSel=scNewG=""}_r.apply(this,arguments)}}
