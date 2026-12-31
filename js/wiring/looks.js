/* ---------- wiring: the looks (Dec 31) ----------
   Runs after the clean layout, whose pages a look dresses up. */
{const was=V.today;V.today=()=>{if(!lwOn()||peek)return was();const all=ui.lyAll;ui.lyAll=true;try{return lwSplit(was())+lwBack()}finally{ui.lyAll=all}}}
{const was=render;render=function(){was.apply(this,arguments);try{lwPaint()}catch(e){console.warn("look",e)}}}
/* picking a layout or a theme means you want that one, so the look steps aside */
for(const k of ["look","theme","shuffle"]){const was=ACT[k];ACT[k]=id=>{if(me&&!peek&&(k!=="shuffle"||id))S.lw="off";return was(id)}}
Object.assign(ACT,{lwOff:()=>{change(()=>S.lw="off","Your old look is back");scrollTo(0,0)},lwGo:()=>{change(()=>S.lw="glass","Glass look on");scrollTo(0,0)}});
{const was=setLookCards;setLookCards=()=>was().replace('<div class="tiles">','<div class="tiles">'+lwTile())}
