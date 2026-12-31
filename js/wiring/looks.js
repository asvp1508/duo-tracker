/* ---------- wiring: the looks (Dec 31) ----------
   Runs after the clean layout, whose pages a look dresses up. */
{const was=V.today;V.today=()=>{if(!lwOn()||peek)return was();const all=ui.lyAll;ui.lyAll=true;try{return lwSplit(was())+lwBackCard()}finally{ui.lyAll=all}}}
{const was=render;render=function(){was.apply(this,arguments);try{lwPaint()}catch(e){console.warn("look",e)}}}
/* picking a layout or a theme means you want that one, so the look steps aside */
for(const k of ["look","theme","shuffle"]){const was=ACT[k];ACT[k]=id=>{if(me&&!peek&&(k!=="shuffle"||id))S.lw="off";return was(id)}}
Object.assign(ACT,{lwOff:()=>{change(()=>S.lw="off","Your old look is back");scrollTo(0,0)},lwSet:k=>{if(k!=="daily"&&!lwOf(k))return;change(()=>S.lw=k,k==="daily"?"A new look every day":lwOf(k)[1]+" look on");goTo("today")},lwPick:()=>{lySet("Layout");document.querySelector(".lw-picker")?.scrollIntoView({block:"start"})}});
{const was=setLookCards;setLookCards=()=>lwPicker()+was()}
