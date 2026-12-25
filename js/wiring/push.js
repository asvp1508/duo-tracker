/* Puts the alerts card in Settings, above Display, and hooks up its buttons (js/push/). */
{const _se=V.settings;V.settings=()=>_se().replace(/(<section class="card wide"><h2>Display<\/h2>)/,m=>pushCard()+m)}
Object.assign(ACT,{pushOnB:()=>pushEnable(),pushOff:()=>pushDisable(),pushTest:()=>pushTest(),pushCopy:id=>pushCopy(id),
  pushStep:id=>{pushAt=+id;pushSee=true;render()},pushMore:()=>{pushSee=!pushSee;render()},
  pushPick:(id,el)=>{change(()=>{S.pushSet={...pushSet(),[id]:!!el.checked}},"Saved");pushDoc().set(pushMirror(),{merge:true}).then(()=>pushTell("set")).catch(()=>toast("Couldn't save that. Check your connection"))}});
Object.assign(FORMS,{
  vapid:f=>{const k=String(f.k||"").trim();if(!PUSH_KEY_RE.test(k))return toast("That doesn't look like a Web Push key");pushAt=1;change(()=>{S.vapid=k},"Key saved")},
  pushUrl:f=>{const u=String(f.u||"").trim();if(!PUSH_URL_RE.test(u))return toast("That should start with https://script.google.com/macros/s/ and end in /exec");pushAt=0;pushSee=false;change(()=>{S.pushUrl=u},"Connected. Now turn it on for this device")}});
