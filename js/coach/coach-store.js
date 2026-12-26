/* ---------- Krishna, once called Coach (Gemini, free tier) ----------
   He sees only YOUR own logs (never your duo's chat, Reflect or private stuff; for duo challenges it
   gets your duo's shared weekly totals only). He gets your full history (coach-history.js) and a map of the app
   (coach-app-guide.js). Your own reflections go only if you switch that on (CO_.refl, saved in private/ai). Your Google AI Studio key is pasted in his tab and kept in
   people/<uid>/private/ai, owner-only like Reflect, plus a copy on this device. The chat lives in
   people/<uid>/private/coach (owner-only, last 120 messages) + a device copy (KEY+".coach").
   The app calls Google's Gemini API straight from the browser; no key is ever in this repo.
   When you ask it to log or add something, the reply carries an ```actions``` JSON block. Nothing is added
   until you tap Add on the card under the reply. */
TABS.splice(TABS.findIndex(t=>t[0]==="dharma"),0,["coach","Krishna"]);
QGROUPS[0][1].push("coach");
if(location.hash==="#coach")tab="coach";
IC.coach='<path d="M12 21.5V15"/><path d="M12 15.5C6.8 14 5 10.3 6.6 6.6 7.8 4 9.8 2.8 12 2.2c2.2.6 4.2 1.8 5.4 4.4 1.6 3.7-.2 7.4-5.4 8.9z"/><circle cx="12" cy="9" r="2.9"/><circle cx="12" cy="9.4" r=".9"/>';/* a peacock feather */
const AI_API="https://generativelanguage.googleapis.com/v1beta/";
let CO_={u:"",msgs:[],key:"",model:"",models:[],loaded:false,busy:false,err:"",saveT:null};
function coLoad(){if(CO_.u===me)return;const L=lsGet(".coach",null)||{};CO_={u:me,msgs:Array.isArray(L.msgs)?L.msgs:[],updated:+L.updated||0,key:String(L.key||""),model:String(L.model||""),models:Array.isArray(L.models)?L.models:[],kAt:+L.kAt||0,refl:L.refl,loaded:false,busy:false,err:"",saveT:null};coPull()}
const coStore=()=>lsSet(".coach",{msgs:CO_.msgs,updated:CO_.updated,key:CO_.key,model:CO_.model,models:CO_.models,kAt:CO_.kAt,refl:CO_.refl});
async function coPull(){if(!db||!me)return;const u=me;
  try{const col=db.collection("people/"+u+"/private"),[c,k]=await Promise.all([col.doc("coach").get(),col.doc("ai").get()]);if(me!==u)return;
    const cd=c.exists?c.data():null,kd=k.exists?k.data():null;
    if(cd&&(+cd.updated||0)>CO_.updated){try{CO_.msgs=JSON.parse(cd.json||"[]")}catch(e){}CO_.updated=+cd.updated||0}
    if(kd&&(+kd.at||0)>CO_.kAt){CO_.key=String(kd.key||"");CO_.model=String(kd.model||"");CO_.models=Array.isArray(kd.models)?kd.models:[];CO_.kAt=+kd.at||0;CO_.refl=typeof kd.refl==="boolean"?kd.refl:undefined}
    else if(CO_.kAt&&(!kd||(+kd.at||0)<CO_.kAt))coPushKey();
    if(!cd&&CO_.msgs.length)coSave();
    coStore()}catch(e){}
  CO_.loaded=true;if(tab==="coach"&&!CO_.busy)coRender()}
function coSave(){CO_.updated=Date.now();CO_.msgs=CO_.msgs.slice(-120);coStore();clearTimeout(CO_.saveT);CO_.saveT=setTimeout(()=>{if(!db||!me)return;liveWait(db.collection("people/"+me+"/private").doc("coach").set({json:JSON.stringify(CO_.msgs),updated:CO_.updated}),2e4).catch(()=>{})},800)}
function coPushKey(){if(!db||!me)return;liveWait(db.collection("people/"+me+"/private").doc("ai").set({key:CO_.key,model:CO_.model,models:CO_.models,at:CO_.kAt,...(typeof CO_.refl==="boolean"?{refl:CO_.refl}:{})}),2e4).catch(()=>{})}
