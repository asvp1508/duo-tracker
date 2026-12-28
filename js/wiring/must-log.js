/* ---------- wiring: log every day (js/notify/must-log.js) ---------- */
/* on her account the bar replaces the Catch up banner, and only days from ML_FROM on are asked for */
{const was=catchUp;catchUp=function(){if(!mlOn())return was();const L=mlDue(),of=k=>L.filter(x=>x.k===k).map(x=>x.d);return {nights:of("sleep"),water:of("water")}}}
{const was=cuShown;cuShown=function(){return mlOn()?{...catchUp(),lv:""}:was()}}
{const was=render;render=function(){was.apply(this,arguments);mlPaint()}}
/* every food form wants protein as well as calories, and a missing number shows up empty instead of 0 */
{const was=V.food;V.food=()=>{const h=was();return mlOn()&&!peek?h.replace(/name="p(_\w+)?"/g,m=>m+" required"):h}}
{const was=feForm;feForm=function(f){const h=was(f);return mlOn()&&!mlFull(f)?h.replace(/name="(p|kcal)" value="0"/g,'name="$1" value=""'):h}}
/* saved from a form, so the numbers were really typed or read, even a 0 */
for(const k of ["food","foodShot","barcode","foodFix"]){const was=FORMS[k];FORMS[k]=f=>{const had=new Set(S.food.map(x=>x.id));was(f);
  if(!mlOn())return;let ch=false;S.food.forEach(x=>{if((!had.has(x.id)||(k==="foodFix"&&x.id===f.id))&&!mlFull(x)){x.z=1;ch=true}});if(ch){save();mlPaint()}}}
/* a break still pauses streaks and check-ins, so say what it doesn't pause */
{const was=brToday;brToday=function(){const h=was();return mlOn()?h.replace("the app won't nag you","only daily logging still reminds you"):h}}
{const was=brCard;brCard=function(){const h=was();return mlOn()?h.replace("Catch up and check-ins stop nagging","check-ins stop (daily logging doesn't)"):h}}
Object.assign(ACT,{
  mlOpen:()=>mlOpen(),mlGo:i=>mlGo(mlList[+i]),mlSay:i=>{const x=mlList[+i];if(x)mlSay(x)},
  mlLater:m=>{mlWait(+m);mlShut()},
});
