/* ---------- clean layout: features you can switch off (Dec 25) ----------
   S.off = {key: 1}. Keys are tabs, or features from the What's new list (js/guide/new-list.js), which already says what each one is
   and where it sits. Switching something off only hides it: nothing you logged is deleted, and it comes back as it was. */
const featOff=k=>!!(S.off||{})[k];
/* always there: without these you couldn't get back */
const FEAT_KEEP=new Set(["today","study","me","settings","chat"]);
const FEAT_SKIP=new Set(["voice","ask","jarvis","second","closet","air","photo","face"]); /* always on, or part of a tab that has its own switch */
const featTabs=()=>TABS.filter(t=>!FEAT_KEEP.has(t[0])).map(t=>[t[0],t[1]]);
const featList=()=>NF_ALL.filter(x=>!FEAT_SKIP.has(x[0]));
/* take what's off out of a freshly drawn tab */
function featHide(root){if(!S.off)return;
  for(const [k,t,,,sel] of featList())if(featOff(k)&&t===tab)try{root.querySelectorAll(sel).forEach(el=>el.remove())}catch(e){}}
function featSheet(){document.getElementById("featSheet")?.remove();const el=document.createElement("div");el.className="sheet";el.id="featSheet";
  const box=([k,n])=>`<label class="opt"><input type="checkbox" name="${k}"${featOff(k)?"":" checked"}><span>${esc(n)}</span></label>`;
  el.innerHTML=`<form><h2>What you use</h2><p class="mute">Untick anything you don't need and it's hidden. Nothing you logged is deleted. Just for you.</p>
   <h3>Tabs</h3><div class="ftgrid">${featTabs().map(box).join("")}</div><h3>Extras</h3><div class="ftgrid">${featList().map(x=>box([x[0],x[2]])).join("")}</div>
   <div class="row dgsave"><button type="button" data-x>Cancel</button><button class="go">Save</button></div></form>`;
  document.body.appendChild(el);
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest("[data-x]"))el.remove()});
  el.querySelector("form").addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();const off={...S.off};
    e.target.querySelectorAll("input").forEach(i=>{if(i.checked)delete off[i.name];else off[i.name]=1});
    el.remove();change(()=>{S.off=off},"Saved")})}
