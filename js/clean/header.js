/* ---------- clean layout: Mic and Camera at the top of every screen (Dec 25) ----------
   The mic button (js/wiring/voice.js) moves up into the header, so it never covers anything. The camera button asks what you're pointing
   at and opens the right tool. */
IC.lygo='<path d="M9 6l6 6-6 6"/>';IC.lycam='<path d="M4.5 7.5h3L9 5h6l1.5 2.5h3A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V9a1.5 1.5 0 0 1 1.5-1.5z"/><circle cx="12" cy="13" r="3.6"/>';
IC.lybar='<path d="M4 6v12M7.5 6v12M11 6v12M13.5 6v12M17 6v12M20 6v12"/>';IC.lypage='<path d="M6 3h8l4 4v14H6z"/><path d="M9 11h6M9 15h6"/>';IC.lytext='<path d="M5 6h14M12 6v13M9 19h6"/>';
const camBtn=document.createElement("button");
Object.assign(camBtn,{id:"camBtn",className:"bell",type:"button",hidden:true,innerHTML:icon("lycam"),title:"Camera"});camBtn.dataset.act="lyCam";camBtn.setAttribute("aria-label","Camera");document.querySelector(".top").appendChild(camBtn);
/* [icon, name, what it does, the feature's switch, what opens it] */
const LY_CAM=[["lybar","A barcode","Logs the food","barcode",()=>{goTo("food");ACT.bcScan()}],["food","My food","Fills in the calories from a picture","food",()=>{goTo("food");ACT.fpPick()}],
  ["lypage","Homework pages","Makes one clean PDF","scan",()=>ACT.scan()],["lytext","Words on a page","Copies the text","copy",()=>ACT.copytext()]];
const lyCams=()=>LY_CAM.filter(c=>!featOff(c[3])&&!(c[3]==="barcode"&&featOff("food")));
function lyCam(){document.getElementById("lyCam")?.remove();const el=document.createElement("div");el.className="sheet ly-low";el.id="lyCam";el.setAttribute("role","dialog");el.setAttribute("aria-label","Camera");
  el.innerHTML=`<form><h2>What are you pointing at?</h2>${lyCams().map((c,i)=>`<button type="button" data-c="${i}"><em>${icon(c[0])}</em><span class="grow"><b>${c[1]}</b><span class="mute">${c[2]}</span></span>${icon("lygo")}</button>`).join("")}<button type="button" class="ly-x" data-x>Close</button></form>`;
  document.body.appendChild(el);const L=lyCams();
  el.addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(b){el.remove();L[+b.dataset.c][4]()}else if(e.target===el||e.target.closest("[data-x]"))el.remove()});
  el.querySelector("[data-c]")?.focus()}
addEventListener("keydown",e=>{const el=document.getElementById("lyCam");if(el&&e.key==="Escape")el.remove()});
function lyHeader(){const on=lookClean()&&!!me&&!loading&&rlOpen&&!denied,top=document.querySelector(".top"),h=top.querySelector("h1");
  const P=LY_PLACES.find(p=>p[0]===lyPlaceOf(tab)),name=!on?"Duo Tracker":PHONE.matches||tab==="me"?P[1]:lyName(tab);if(h.textContent!==name)h.textContent=name;
  camBtn.hidden=!on||!!peek||!lyCams().length;
  const home=lookClean()?top:document.body;if(voBtn.parentElement!==home)home.appendChild(voBtn);if(on)voBtn.hidden=!!peek}
/* the mic's box also gets you to the two things you'd otherwise look for on Today */
{const was=voOpen;voOpen=function(plan){was(plan);const b=document.querySelector("#voice .vobox form");
  if(b&&lookClean()&&!plan)b.insertAdjacentHTML("afterend",`<div class="row ly-vo">${featOff("plan")?"":'<button type="button" data-act="lyPlan">Plan my day</button>'}<button type="button" data-act="lyAsk">Ask about me</button></div>`)}}
