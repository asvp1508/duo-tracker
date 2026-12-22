/* Hooks the coach into the app: Coach tab view, chat send, key form, buttons, and scroll-to-newest after renders. */
V.coach=coView;
function coRender(){if(tab!=="coach")return;const ae=document.activeElement,f=ae&&ae.id==="coIn";render();coScroll();if(f){const el=document.getElementById("coIn");if(el&&!el.disabled){el.focus();el.selectionStart=el.selectionEnd=el.value.length}}}
function coScroll(){const L=document.getElementById("coLog");if(L)L.scrollTop=L.scrollHeight}
document.addEventListener("input",e=>{if(e.target&&e.target.id==="coIn")ui.coDraft=e.target.value});
document.addEventListener("keydown",e=>{if(e.target&&e.target.id==="coIn"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();const f=e.target.form;if(f)f.requestSubmit()}});
async function coGo(){if(CO_.busy||!CO_.key)return;CO_.busy=true;CO_.live="";coRender();
  try{const raw=await coAsk(t=>{CO_.live=t;const el=document.getElementById("coLive");if(el){el.innerHTML=coMd(coSplit(t).t);coScroll()}}),p=coSplit(raw);CO_.msgs.push({id:uid(),r:"m",t:p.t||"Done.",acts:p.acts||undefined,at:Date.now()})}
  catch(e){CO_.msgs.push({id:uid(),r:"e",t:typeof e==="string"?e:"Something went wrong. Try again.",at:Date.now()})}
  CO_.busy=false;CO_.live="";coSave();if(tab==="coach")coRender();else toast("Your coach replied")}
function coSendText(t){t=String(t||"").trim();if(!t||CO_.busy)return;CO_.msgs=CO_.msgs.filter(m=>m.r!=="e");CO_.msgs.push({id:uid(),r:"u",t:t.slice(0,4000),at:Date.now()});ui.coDraft="";coSave();coGo()}
Object.assign(FORMS,{
  coSend:f=>coSendText(f.t),
  coKey:async f=>{const k=String(f.k||"").replace(/\s+/g,"").replace(/^["'`]+|["'`]+$/g,"");if(k.length<10||/[^\x21-\x7e]/.test(k)){CO_.err="That doesn't look like a whole key. Copy it again from AI Studio and paste all of it.";return render()}
    CO_.err="";toast("Checking your key…");try{const L=await coCheckKey(k);CO_.key=k;CO_.models=L;CO_.model=L[0];CO_.kAt=Date.now();coStore();coPushKey();toast("Coach connected ✨")}catch(e){CO_.err=typeof e==="string"?e:"Couldn't check the key. Try again."}render()}});
Object.assign(ACT,{
  coChip:id=>{const[g,j]=String(id).split("|"),grp=CO_CHIPS.find(x=>x[0]===g),c=grp&&grp[1][+j];if(!c)return;
    if(c[2]){ui.coDraft=c[1];coRender();const el=document.getElementById("coIn");if(el){el.focus();el.selectionStart=el.selectionEnd=el.value.length}}else coSendText(c[1])},
  coRetry:()=>{CO_.msgs=CO_.msgs.filter(m=>m.r!=="e");if(CO_.msgs.length&&CO_.msgs[CO_.msgs.length-1].r==="u")coGo();else coRender()},
  coNew:()=>{if(CO_.busy||!CO_.msgs.length||!confirm("Clear this coach chat? Your logs stay as they are."))return;CO_.msgs=[];coSave();coRender()},
  coKeyOff:()=>{if(!confirm("Remove your Gemini key? The coach stops until you paste one again."))return;CO_.key="";CO_.model="";CO_.models=[];CO_.kAt=Date.now();coStore();coPushKey();render()},
  coAdd:i=>{const m=CO_.msgs[+i];if(!m||m.done||!m.acts)return;let n=0;m.done=true;coSave();change(()=>{m.acts.forEach(a=>{try{if(CO_DO[a.type](a,true))n++}catch(e){}})});coScroll();
    toast(n?"Added "+n+(n>1?" things":" thing")+". Undo if that's wrong.":"Nothing to add",!!n)},
  coRefl:v=>{CO_.refl=v==="1";CO_.kAt=Date.now();coStore();coPushKey();toast(CO_.refl?"Your coach can read your reflections now":"Your coach won't read your reflections");coRender()},
  coSkip:i=>{const m=CO_.msgs[+i];if(!m)return;m.skip=true;coSave();coRender()}});
/* reload on account switch; scroll to newest after any render of the tab */
{const _r=render;render=function(){if(me&&CO_.u&&CO_.u!==me)CO_.u="";_r.apply(this,arguments);if(tab==="coach")coScroll()}}
