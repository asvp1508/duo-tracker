/* Lantern river, the words: one good thing a night. Yours alone unless you tick "let them see it".
   Kept in people/<uid>/private/lanterns (owner-only, like Reflect) with a copy on this device. A shared one is also put in S.lanterns,
   the part of your data your duo's app can read. Each: {id, d day, x words, at, sh shared, del}. */
let LN={u:"",L:[],updated:0,loaded:false,t:null};
const lnLive=()=>LN.L.filter(l=>!l.del);
const lnTonight=()=>lnLive().find(l=>l.d===today());
const lnClean=l=>l&&typeof l.id==="string"&&/^\d{4}-\d\d-\d\d$/.test(l.d)?{id:l.id,d:l.d,x:String(l.x||"").slice(0,200),at:+l.at||0,sh:!!l.sh,...(l.del?{del:1}:{})}:null;
/* the newer copy of each lantern wins, so two devices can both add without losing any */
function lnMerge(a,b){const m=new Map();for(const l of [...a,...b].map(lnClean).filter(Boolean)){const o=m.get(l.id);if(!o||l.at>o.at)m.set(l.id,l)}return [...m.values()].sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:p.at-q.at)}
const lnStore=()=>lsSet(".lanterns",{L:LN.L,updated:LN.updated});
const lnDoc=()=>db.collection("people/"+me+"/private").doc("lanterns");
const lnParse=d=>{try{const L=JSON.parse(d.json||"[]");return Array.isArray(L)?L:[]}catch(e){return []}};
function lnLoad(){if(LN.u===me)return;const c=lsGet(".lanterns",null)||{};LN={u:me,L:lnMerge(Array.isArray(c.L)?c.L:[],[]),updated:+c.updated||0,loaded:false,t:null};lnPull()}
async function lnPull(){if(!db||!me)return;const u=me;
  try{const s=await lnDoc().get();if(me!==u||LN.u!==u)return;const cloud=s.exists?lnParse(s.data()):[],was=JSON.stringify(LN.L);LN.L=lnMerge(LN.L,cloud);LN.loaded=true;lnStore();
    if(JSON.stringify(LN.L)!==JSON.stringify(lnMerge(cloud,[])))lnPush();if(JSON.stringify(LN.L)!==was)lnChanged()}
  catch(e){}}
/* reads before it writes, so a lantern lit on another device is never overwritten; tries again if it can't get through */
function lnPush(wait=600){clearTimeout(LN.t);LN.t=setTimeout(async()=>{if(!db||!me)return;const u=me;
  try{const s=await liveWait(lnDoc().get(),2e4);if(me!==u||LN.u!==u)return;LN.L=lnMerge(LN.L,s.exists?lnParse(s.data()):[]);LN.updated=Date.now();lnStore();await liveWait(lnDoc().set({json:JSON.stringify(LN.L),updated:LN.updated}),2e4)}
  catch(e){if(me===u)lnPush(3e4)}},wait)}
function lnChanged(){if(tab==="wonders"&&!wdNow&&!peek)render();if(wdNow&&wdNow.id==="river"&&wdNow.scene)wdNow.scene.fill()}
function lnSave(l){LN.L=lnMerge(LN.L.filter(x=>x.id!==l.id),[l]);lnStore();lnPush();
  const sh=lnLive().filter(x=>x.sh).slice(-400).map(x=>({id:x.id,d:x.d,x:x.x}));if(JSON.stringify(sh)!==JSON.stringify(S.lanterns||[]))change(()=>{S.lanterns=sh})}
const lnAdd=(x,sh)=>{const l={id:uid(),d:today(),x:String(x).trim().slice(0,200),at:Date.now(),sh:!!sh};lnSave(l);return l};
const lnDel=id=>{const l=LN.L.find(x=>x.id===id);if(l)lnSave({...l,x:"",sh:false,del:1,at:Date.now()})};
/* everything on the water: your lanterns, the ones your duo let you see, and a small lamp for each past day you logged four or more things */
function lnWater(){const out=lnLive().map(l=>({...l,k:0,who:"You"}));
  for(const b of buddyIds())for(const l of (Array.isArray(buddies[b].lanterns)?buddies[b].lanterns:[]).map(lnClean).filter(Boolean))out.push({...l,k:1,who:firstName(b),del:0});
  const days={};try{for(const it of heroItems(S,365))(days[it.day]=days[it.day]||new Set()).add(it.cat)}catch(e){}
  for(const d in days)if(days[d].size>=4)out.push({id:"g"+d,d:addDays(today(),+d-364),x:"A full day: "+[...days[d]].map(k=>VX_LBL[k].toLowerCase()).join(", ")+".",k:2,who:""});
  return out.filter(l=>l.d<=today())}
