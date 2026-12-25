function downloadBackup(){
  const c=CHAT[me]||{},chat={m:c.m||[],read:c.read||0,clr:c.clr||0,uns:c.uns||0,st:c.st||{}};
  const blob=new Blob([JSON.stringify({app:"duo-tracker",v:2,exported:new Date().toISOString(),uid:me||"",data:S,reflections:rlHas()&&!rlOpen?[]:Object.values(RF.e).filter(rfHas),privateNotes:rlHas()&&!rlOpen?[]:Object.values(PV.e).filter(x=>!x.del),yearLines:rlHas()&&!rlOpen?[]:ylBackup(),chat},null,1)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="duo-tracker-backup-"+today()+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  lsSet(".lastDownload",Date.now());toast(rlHas()&&!rlOpen?"Backup downloaded without reflections. Unlock Reflect first to include them.":"Backup file downloaded");render();
}
function restoreFrom(d,label){
  const x=d&&d.data&&d.data.subjects?d.data:d;
  if(!x||!Array.isArray(x.subjects))return toast("That doesn't look like a Duo Tracker backup");
  const from=d&&typeof d.uid==="string"&&/^[\w-]{6,128}$/.test(d.uid)&&me&&d.uid!==me?d.uid:"";
  if(!confirm(from?"This backup is from your other Google account. Move everything from it into this account? Whatever this account has now is kept as a copy on this device.":"Replace everything in the app with "+label+"? Your current data is kept as a copy on this device in case you change your mind."))return;
  if(d&&d.reflections)rfMerge(d.reflections);if(d)pvMerge(d.privateNotes);
  if(d&&d.yearLines)ylMerge(d.yearLines);
  const y=from?JSON.parse(JSON.stringify(x).split(from).join(me)):x;if(from)y.nick="";
  keepCopy(S,"Before restoring "+label);change(()=>{const th=S.theme;S=fix(y);if(!S.theme)S.theme=th},from?"Moved your data into this account":"Restored "+label);
  if(from)moveIn(from,d.chat);
}
