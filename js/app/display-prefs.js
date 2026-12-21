/* ---------- text size + high contrast (per device: .disp = {z, hc}) ---------- */
const dispPref=()=>Object.assign({z:100,hc:false},lsGet(".disp",{}));
function dispApply(){const p=dispPref();document.documentElement.style.setProperty("--zoom",String(p.z/100));document.body.classList.toggle("zoomed",p.z!==100);document.body.classList.toggle("hc",!!p.hc)}
dispApply();
function dispCard(){const p=dispPref(),n=nightPref();return `<section class="card wide"><h2>Display</h2>
  <div class="row" style="gap:12px;flex-wrap:wrap"><label class="grow">Text size <b class="num" id="zv">${p.z}%</b><br><input type="range" min="85" max="140" step="5" value="${p.z}" data-disp="z" style="width:100%" aria-label="Text size"></label>
   <button role="switch" aria-checked="${!!p.hc}" class="${p.hc?"go":""}" data-act="hcToggle">High contrast: ${p.hc?"On":"Off"}</button></div>
  <div class="row" style="gap:10px;margin-top:12px;flex-wrap:wrap"><span class="grow"><b>Night theme</b><br><span class="mute">From 10 PM until your day starts, switch to a darker theme on this device.</span></span>
   <select data-disp="nk" aria-label="Night theme"${n.on?"":" disabled"}>${Object.entries(THEMES).filter(([,T])=>T.dark).map(([k,T])=>`<option value="${k}"${n.k===k?" selected":""}>${esc(T.name)}</option>`).join("")}</select><button role="switch" aria-checked="${n.on}" class="${n.on?"go":""}" data-act="nightToggle">${n.on?"On":"Off"}</button></div>
  <p class="mute" style="font-size:13px;margin:10px 0 0">Keyboard: press <b>?</b> on a laptop to see shortcuts. These settings are just for this device.</p></section>`}
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.disp;if(k!=="z")return;const p=dispPref();p.z=+e.target.value;lsSet(".disp",p);dispApply();const v=document.getElementById("zv");if(v)v.textContent=p.z+"%"});
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.disp;if(k!=="nk")return;const p=nightPref();p.k=e.target.value;lsSet(".night",p);render()});
