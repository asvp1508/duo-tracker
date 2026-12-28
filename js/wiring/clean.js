/* ---------- wiring: the clean layout (Dec 25) ----------
   Runs after every other feature has hooked into the tabs, so it sees each page complete. Quest and Classic never go through here. */
/* on Today the catch-up banner is one of the notices */
let lyCatching=false;
const lyCatch=()=>{lyCatching=true;try{return catchUpBanner()}finally{lyCatching=false}};
{const was=catchUpBanner;catchUpBanner=function(){return lookClean()&&tab==="today"&&!peek&&!lyCatching?"":was()}}
{const was=V.today;V.today=()=>{const h=was();return lookClean()&&!peek?lyToday(h):h}}
/* what left Today */
{const was=V.stats;V.stats=()=>was()+(lookClean()&&!peek?qBadgeCard(qBadges(S)).replace("card q-badges","card wide q-badges"):"")}
/* the verse of the day sits on Dharma, or on Krishna's tab while Dharma is put away */
{const k=DHARMA_ON?"dharma":"coach",was=V[k];V[k]=()=>was()+(lookClean()&&!peek?gitaHTML(gitaDay(today()),"card wide"):"")}
{const was=render;render=function(){
  if(tab==="me"&&!lookClean())tab="settings";
  if(lastTab!==tab)ui.lyAll=ui.lyMore=false;
  const on=lookClean()&&!!me;document.body.classList.toggle("clean",on);
  was.apply(this,arguments);
  lyFold();lySubsPaint();lyHeader()}}
Object.assign(ACT,{
  lyAll:()=>{ui.lyAll=!ui.lyAll;render()},lyMore:()=>{ui.lyMore=!ui.lyMore;render()},
  lyCam:()=>lyCam(),lySet:n=>lySet(n),featEdit:()=>featSheet(),
  lyPlan:()=>{voClose();ACT.dpTalk()},lyAsk:()=>{voClose();ACT.ask()},
});
/* the features guide and the tour point at where things are in this layout */
{const was=nfSpot,at={plan:"#voBtn",ask:"#srchBtn",jarvis:"#voBtn"};nfSpot=()=>{const k=NF&&lookClean()&&at[NF[0]];return k&&tab===NF[1]&&!peek?document.querySelector(k):was()}}
