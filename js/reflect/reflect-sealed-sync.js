/* Server reflection docs -> local entries: decrypt, re-seal old plaintext, track what the key can't open. */
/* turn the latest server docs into local entries (serialized: decrypting is async) */
function rfRun(){const uid0=me;rfQ=rfQ.then(()=>me===uid0&&rfApply()).catch(()=>{});return rfQ}
async function rfApply(){let ch=false,dirt=false;
  for(const d of Object.keys(rfDocs)){const c=rfDocs[d];if(RF.dirty[d])continue;let o=null,reseal=false;
    if(!c.ct){o=c;reseal=true}/* written before encryption existed */
    else{o=await rfOpenDoc(c,d);if(!o){const l=RF.e[d];if(rkCur&&rfHas(l)&&c.k!==rkCur){RF.dirty[d]=1;dirt=true;delete rfLost[d]}else if(rkCur&&!rfHas(l))rfLost[d]=c.k||"?";continue}reseal=c.k!==rkCur}
    delete rfLost[d];const l=RF.e[d];
    if(!l||(c.updated||0)>(l.updated||0)){RF.e[d]={date:d,mood:String(o.mood||""),went:String(o.went||""),change:String(o.change||""),text:String(o.text||""),updated:c.updated||0};ch=true}
    if(reseal){RF.dirty[d]=1;rfMig[d]=RF.e[d].updated;dirt=true}}
  for(const d in rfLost)if(!rfDocs[d])delete rfLost[d];
  if(ch||dirt)rfStore();if(dirt||Object.keys(RF.dirty).length)rfFlush();
  if(tab==="reflect"&&(ch||dirt)){const ae=document.activeElement;if(ae&&ae.dataset&&ae.dataset.rf&&ae.tagName==="TEXTAREA")rfMark();else if(!(ae&&ae.closest&&ae.closest("form")))render()}
}
/* entries the current key can't open (sealed under a key from before a passcode reset), shown in Reflect */
function rkCard(){
  if(peek||!rlOpen)return "";const n=Object.keys(rfLost).length;if(!n&&!rkStale)return "";
  return `<div class="card wide rfwarn"><b>🔐 ${rkStale?"Your reflections are sealed with an earlier passcode":`${n} older reflection${n>1?"s are":" is"} sealed with an earlier passcode`}</b><p class="mute" style="margin:4px 0 10px">${rkStale?"Your passcode was changed somewhere the key didn't follow. Type the passcode you used before to open them again.":"They were written before your passcode was reset. If you remember the old passcode, type it to open them again. Without it nobody can read them, not even you."}</p><form class="row" data-form="rkOld" autocomplete="off"><input type="password"${rlPadA()} name="code" placeholder="Earlier passcode" aria-label="Earlier passcode" class="grow" required><button class="go">Open them</button></form>${rkStale?`<p class="mute" style="margin-top:8px">Can't remember it? <button class="linkb" data-act="rkFresh">Start a new key</button> keeps what this device has and leaves the rest sealed.</p>`:""}</div>`;
}
