/* Fetching, opening, making and re-wrapping the reflection key. The scheme is described in reflect-keys.js. */
/* the key doc as the server has it (the cache can be empty on a new device even when one exists) */
async function rkFetch(){const d=await rkRef().get({source:"server"});rkDoc=d.exists?d.data():null;rkKnown=true;return rkDoc}
/* try one passcode on every wrap we have; returns true if it opened the current key */
async function rkTry(code){const doc=rkDoc||{};let cur=false;for(const w of [doc.cur,...(doc.old||[])]){if(!w||RK[w.kid])continue;const k=await rkUnwrap(code,w);if(k)RK[w.kid]=k}
  if(doc.cur&&RK[doc.cur.kid]){rkCur=doc.cur.kid;cur=true}return cur}
async function rkSave(doc){doc.set=Date.now();await liveWait(rkRef().set(doc),2e4);rkDoc=doc}
/* after unlocking (or setting the first passcode): open the key, or make one if there's none yet */
async function rkOpen(code,fresh){rkCode=code;if(!(window.crypto&&crypto.subtle))return;const uid0=me;
  try{
    if(!rkKnown){try{await rkFetch()}catch(e){if(fresh||!(rkDoc&&rkDoc.cur))throw e}}if(me!==uid0)return;/* offline: a cached key doc is fine for opening, never for making a new one */
    if(fresh||!rkDoc||!rkDoc.cur){
      const prev=rkDoc&&rkDoc.cur?[rkDoc.cur,...(rkDoc.old||[])].slice(0,12):[];
      const key=await rkNew(),kid=rkId();await rkSave({cur:await rkWrap(code,key,kid),old:prev});RK[kid]=key;rkCur=kid;rkStale=false;
      await rkFetch();if(rkDoc&&rkDoc.cur&&rkDoc.cur.kid!==kid){rkCur="";await rkTry(code)}/* another device made one at the same moment: use theirs */
    }else rkStale=!(await rkTry(code));
  }catch(e){clearTimeout(rkGo);rkGo=setTimeout(()=>{if(me===uid0&&rkCode&&!rkCur)rkOpen(rkCode,fresh)},3e4);return}
  if(me!==uid0)return;rfRun();
}
/* new passcode: same key, wrapped again under the new code */
async function rkRewrap(code){rkCode=code;if(!rkCur||!RK[rkCur]){await rkOpen(code);return}
  try{const doc={cur:await rkWrap(code,RK[rkCur],rkCur),old:(rkDoc&&rkDoc.old)||[]};await rkSave(doc)}catch(e){toast("Couldn't update your reflection key. Change the passcode again once you're online.")}}
/* key doc from the listener */
function rkTake(c,fromCache){if(!fromCache)rkKnown=true;if(!c||!c.cur)return;
  if((c.set||0)<=(rkDoc&&rkDoc.set||0))return;rkDoc=c;
  if(c.cur.kid!==rkCur){rkCur="";if(RK[c.cur.kid])rkCur=c.cur.kid;else if(rkCode)rkTry(rkCode).then(ok=>{rkStale=!ok;rfRun()})}}
