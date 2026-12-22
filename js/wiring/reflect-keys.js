/* Reflection key buttons in Reflect: open entries sealed under an earlier passcode, or start a new key. */
Object.assign(FORMS,{
  rkOld:async f=>{const c=String(f.code||"");if(!c||!rlOpen)return;if(!rkKnown)try{await rkFetch()}catch(e){return toast("Get online first")}
    const had=Object.keys(RK).length,wasStale=rkStale,ok=await rkTry(c);if(Object.keys(RK).length===had)return toast("That passcode doesn't open them");
    if(wasStale&&ok){rkStale=false;if(rkCode&&rkCode!==c)await rkRewrap(rkCode)}toast("Opened");await rfRun();render()},
});
Object.assign(ACT,{
  rkFresh:async()=>{if(!rkCode||!confirm("Start a new key? Reflections on this device are kept and sealed with your current passcode. Any that are only in your account stay sealed under the old one and open again only if you remember the old passcode."))return;await rkOpen(rkCode,true);render()},
});
