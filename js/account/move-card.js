async function moveIn(from,ch){
  try{
    if(!db||!me)throw 0;
    const m=ch&&Array.isArray(ch.m)?JSON.parse(JSON.stringify(ch.m).split(from).join(me)).filter(x=>x&&x.id&&typeof x.x==="string"&&+x.t>0):[];
    const up={json:"[]"},mine=CHAT[me]||{};if(m.length)up.m=firebase.firestore.FieldValue.arrayUnion(...m);
    ["read","clr","uns"].forEach(k=>{if(ch&&+ch[k]>0)up[k]=Math.max(+ch[k],+mine[k]||0)});
    if(ch&&ch.st&&Object.keys(ch.st).length)up.st=JSON.parse(JSON.stringify(ch.st).split(from).join(me));
    await chatRef().set(up,{merge:true});
    await db.doc("people/"+me).set({was:from},{merge:true});
    movedTo[from]=me;render();
  }catch(e){toast("Your data came across, but the chat and the link to your old account didn't save. Get online and restore the same file again.")}
}
async function moveOut(){
  const to=movedTo[me];if(!to||!db||!me)return;
  if(!confirm("Delete everything this old account has in Duo Tracker, including its reflections and chat? Your new account "+(names[to]?"("+names[to]+") ":"")+"already has it all"+(secDays().length?", except your one-second clips: save your movie from the Movie tab first":"")+". This can't be undone."))return;
  const dbx=db,uid0=me;db=null;clearTimeout(saveT);clearTimeout(rfT);toast("Removing this account's data…");
  try{
    for(const c of ["parts","private"]){const s=await dbx.collection("people/"+uid0+"/"+c).get();for(const x of s.docs)await x.ref.delete()}
    await dbx.doc("people/"+uid0).delete();
  }catch(e){db=dbx;return toast("Couldn't finish removing it. Check you're online and try again.")}
  try{Object.keys(localStorage).filter(k=>k.startsWith("duoTracker.v1."+uid0)).forEach(k=>localStorage.removeItem(k))}catch(e){}
  alert("Done. This old account is cleared out of Duo Tracker. You'll be signed out now; sign in with your new Gmail from here on.");
  firebase.auth().signOut().finally(()=>{location.hash="";location.reload()});
}
function moveCard(){
  const to=movedTo[me],from=Object.keys(movedTo).find(k=>movedTo[k]===me&&k!==me);
  if(from)return `<section class="card"><h2>New Google account</h2><p class="mute" style="margin-top:-6px">✓ This account took over from your old one. Your data, reflections and chat came across, and your duo sees just this account now.</p></section>`;
  if(to)return `<section class="card"><h2>Moving to a new Google account</h2><p style="margin-top:-6px">✓ Your new account${names[to]?" ("+esc(names[to])+")":""} has your data. Open the app there first and check everything's in it.</p><p class="mute">Then come back here for the last step. It deletes everything this old account has in Duo Tracker, so your duo stops seeing it.</p><button class="red" data-act="moveOut">Remove my data from this old account</button></section>`;
  return `<section class="card"><h2>Moving to a new Google account?</h2><details><summary>How to bring everything with you</summary><ol style="margin:8px 0 0;padding-left:20px;line-height:1.6"><li>Tap <b>Download backup file</b> above while signed in here. It includes your reflections and the messages you sent.</li><li>Get your new Gmail added to the app's allowed list.</li><li>Sign out, sign in with the new Gmail, then Settings → Backups → <b>Restore from file</b> and pick that file.</li><li>Check it all came across, then sign back in here. A button shows up in this spot to clear out this old account.</li></ol></details></section>`;
}
/* nights a buddy logged for me: they write into their own data (rules only let you write yours), my app copies them into my log */
function takeDuoLogs(){
  if(!me||loading)return;const got=new Set(S.gotDuo||[]),add=[];
  buddyIds().forEach(id=>(buddies[id].duoLogs||[]).forEach(l=>{if(l.to===me&&l.kind==="sleep"&&!got.has(l.id)&&/^\d{4}-\d\d-\d\d$/.test(l.date||"")&&/^\d\d:\d\d$/.test(l.bed||"")&&/^\d\d:\d\d$/.test(l.wake||""))add.push({...l,from:id})}));
  if(!add.length)return;
  const msg=firstName(add[0].from)+" logged your sleep for "+niceDate(add[0].date)+(add.length>1?" and "+(add.length-1)+" more":"");
  change(()=>{add.forEach(l=>{S.gotDuo=[...(S.gotDuo||[]),l.id].slice(-50);S.sleep=S.sleep.filter(e=>e.date!==l.date);S.sleep.push({id:uid(),date:l.date,bed:l.bed,wake:l.wake,q:Math.min(5,Math.max(1,+l.q||3)),by:l.from})})});toast(msg+". Tap Edit in Sleep to change it.");
}
