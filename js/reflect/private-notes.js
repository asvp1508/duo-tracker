/* ---------- private notes: storage for letters to future you ----------
   The worry box was removed Dec 25 2026. Its notes (k:"worry") are never shown, but stay saved, in backups and in "Erase everything".
   Never stored in S (S is readable by your duo). Each one is a doc people/<uid>/private/pv-<id> {json,updated}, owner-only
   in the Firestore rules like Reflect. It has no "date" field, so the reflections listener skips it.
   Device copy: KEY+".pvt" {e:{id:item},dirty:{id:1},draft:{worry:{},letter:{}}}. An item is {id,k:"worry"|"letter",at,updated,...}. */
let PV={e:{},dirty:{},draft:{}},pvState="",pvT=null;
function pvLoad(){const L=lsGet(".pvt",null)||{};PV={e:L.e||{},dirty:L.dirty||{},draft:L.draft||{}};pvState="";clearTimeout(pvT)}
const pvStore=()=>lsSet(".pvt",{e:PV.e,dirty:PV.dirty,draft:PV.draft});
const pvAll=k=>Object.values(PV.e).filter(x=>x&&x.k===k&&!x.del);
function pvPut(x){PV.e[x.id]={...x,updated:Date.now()};PV.dirty[x.id]=1;pvStore();pvFlush()}
const pvDel=id=>{if(PV.e[id])pvPut({id,k:PV.e[id].k,del:true})};
const pvWipe=()=>{PV.draft={};Object.keys(PV.e).forEach(pvDel);pvStore()};
function pvMsg(){return !Object.keys(PV.dirty).length?"Saved privately":pvState==="rules"?"Saved on this device only. Your account refused the private save.":pvState==="off"?"Saved on this device. It syncs when you're back online.":"Saving…"}
const pvMark=()=>document.querySelectorAll(".pvmark").forEach(el=>el.textContent=pvMsg());
/* sends what changed; a write that never answers gives up after 20s and everything unsent goes again in 30s */
async function pvFlush(){
  const P=PV,u=me;if(!db||!u||P.busy)return;P.busy=true;clearTimeout(pvT);let ok=true;
  try{for(const id of Object.keys(P.dirty)){
    const x=P.e[id],ref=db.collection("people/"+u+"/private").doc("pv-"+id);
    await liveWait(x&&!x.del?ref.set({json:JSON.stringify(x),updated:x.updated}):ref.delete(),2e4);
    if(me!==u)break;
    if(P.e[id]===x){delete P.dirty[id];if(x&&x.del)delete P.e[id]}}
    if(P===PV)pvState=""}
  catch(e){ok=false;if(P===PV)pvState=e&&e.code==="permission-denied"?"rules":"off"}
  P.busy=false;if(P!==PV||me!==u)return;pvStore();pvMark();
  if(Object.keys(P.dirty).length)pvT=setTimeout(pvFlush,ok?0:3e4);
}
/* same collection as the reflections, so Firestore shares one connection and nothing is read twice */
function pvListen(){
  return rfCol().onSnapshot(ps=>{
    const seen={};let ch=false;
    ps.docs.forEach(d=>{if(!d.id.startsWith("pv-"))return;const id=d.id.slice(3),c=d.data()||{};seen[id]=1;
      if(PV.dirty[id]||(PV.e[id]&&(+c.updated||0)<=(PV.e[id].updated||0)))return;
      try{PV.e[id]={...JSON.parse(c.json),id};ch=true}catch(e){}});
    if(!(ps.metadata&&ps.metadata.fromCache))for(const id in PV.e)if(!seen[id]&&!PV.dirty[id]){delete PV.e[id];ch=true}
    if(ch){pvStore();if(tab==="reflect"||tab==="today")render()}
    if(Object.keys(PV.dirty).length)pvFlush();
  },e=>{pvState=e&&e.code==="permission-denied"?"rules":"off";pvMark();liveErr(e)});
}
/* from a backup file: adds what's missing or newer, never removes */
function pvMerge(a){if(!Array.isArray(a))return;a.forEach(x=>{if(!x||!/^\w{6,40}$/.test(x.id||"")||!/^(worry|letter)$/.test(x.k)||typeof x.text!=="string"||x.del)return;
  const l=PV.e[x.id];if(!l||l.del||(+x.updated||0)>(l.updated||0))pvPut(x)})}
/* half-written text is kept on this device until you save it, even if the app locks or closes */
const pvDraft=k=>PV.draft[k]||{};
document.addEventListener("input",e=>{const f=e.target.closest&&e.target.closest("form[data-pv]");if(!f||!e.target.name||peek)return;
  PV.draft[f.dataset.pv]={...pvDraft(f.dataset.pv),[e.target.name]:e.target.value};pvStore()});
/* the quick date buttons */
document.addEventListener("click",e=>{const b=e.target.closest("[data-pvd]"),f=b&&b.closest("form[data-pv]");if(!f)return;
  const set=(n,v)=>{const i=f.elements[n];if(i){i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}))}};
  set("on",b.dataset.pvd);const auto=[...f.querySelectorAll("[data-pvn]")].map(x=>x.dataset.pvn),nm=f.elements.name;
  if(b.dataset.pvn)set("name",b.dataset.pvn);else if(nm&&auto.includes(nm.value))set("name","");
  f.querySelectorAll("[data-pvd]").forEach(x=>x.setAttribute("aria-pressed",x===b))});
const pvDates=(L,on)=>`<div class="row pvdates">${L.map(([n,d,nm])=>`<button type="button" class="mini" data-pvd="${d}"${nm?` data-pvn="${esc(nm)}"`:""} aria-pressed="${d===on}">${esc(n)}</button>`).join("")}</div>`;
