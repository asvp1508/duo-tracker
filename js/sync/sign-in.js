/* ---------- Firebase sign-in and sync ---------- */
(()=>{
  if(!window.firebase||String(FIREBASE_CONFIG.apiKey).startsWith("PASTE")){authReady=true;document.getElementById("main").innerHTML=`<section class="card"><h2>Setup needed</h2><p>Paste your Firebase config at the top of index.html.</p></section>`;return}
  firebase.initializeApp(FIREBASE_CONFIG);
  /* Offline cache for one tab only. With synchronizeTabs, every tab shared the one connection of a "primary" tab, and a phone
     that froze that tab in the background left the tab you were looking at with no updates. A second tab now runs
     without the cache (enablePersistence fails there) but with its own connection. */
  const fdb=firebase.firestore();try{fdb.enablePersistence().catch(()=>{})}catch(e){}
  const subs={};let offs=[];LIVE.fdb=fdb;
  const unlistenAll=()=>{offs.forEach(f=>{try{f()}catch(e){}});offs=[];for(const k in subs){try{subs[k]()}catch(e){}delete subs[k]}};
  firebase.auth().onAuthStateChanged(async u=>{
    authReady=true;authUser=u;bdPrev=false;bdHer=null;try{bdClose();bdAmbStop()}catch(e){}
    unlistenAll();LIVE.relisten=null;
    if(!u){rtStop();me=null;render();return}
    me=u.uid;KEY="duoTracker.v1."+me;pplReady=false;pplIds.clear();rfLoad();rlLoad();bdHer=null;bdBoxNote="";bdWho(u.email).then(async v=>{await bdOpenBox(u.email,v?BD.box:BD.box2);if(me!==u.uid)return;bdHer=v;bdCheck();bdHash()});
    try{S=fix(JSON.parse(localStorage.getItem(KEY)))}catch(e){S=blank()}
    names[me]=u.displayName||"";render();rtStart().catch(()=>{});
    try{
      const wait=setTimeout(()=>{setSync("Can't reach sync yet, still trying");if(loading){loading=false;render()}},10000);
      /* no answer (such as the daily limit being used up) isn't a reason to stop: carry on with what this device has, and the listeners bring the rest */
      let mine=null;try{mine=await fdb.collection("people/"+me+"/parts").get()}catch(e){if(e&&e.code==="permission-denied")throw e}clearTimeout(wait);if(me!==u.uid)return;
      db=fdb;fdb.doc("people/"+me).set({name:S.nick||authUser?.displayName||"",photo:authUser?.photoURL||"",email:authUser?.email||""},{merge:true}).catch(()=>{});try{rlCheck()}catch(e){}
      if(!mine&&S.updated&&getBase()===S.updated)setShared(partsOf(S),S.updated);else openParts(mine?mine.docs:[]);
      loading=false;setSync(isDirty()?"Saving…":mine?"Synced":"Reconnecting…");drawSafe();if(mine)liveOk();
      const uid=me,listenAll=()=>{if(me!==uid)return;
      try{offs.push(rfListen())}catch(e){}try{offs.push(saListen())}catch(e){}try{offs.push(chatListen())}catch(e){}
      /* tells the header the truth: fromCache means Firestore thinks it's offline */
      offs.push(fdb.doc("people/"+me).onSnapshot({includeMetadataChanges:true},d=>{liveEcho(d.metadata);if(d.metadata.fromCache){if(/^(Synced|Refreshing…)$/.test(document.getElementById("sync").textContent))setSync(navigator.onLine===false?"Offline, showing saved data":"Reconnecting…")}else{if(/^(Reconnecting…|Offline, showing saved data|Can't reach sync)/.test(document.getElementById("sync").textContent))setSync(syncWord())}},liveErr));
      offs.push(fdb.collection("people/"+me+"/parts").onSnapshot(ps=>{
        const vcc=ps.docChanges().find(x=>x.doc.id==="call");if(vcc){try{vcMineDoc(vcc.type==="removed"?null:vcc.doc.data())}catch(e){}}
        if(ps.docs.some(d=>logDoc(d.id)&&d.metadata&&d.metadata.hasPendingWrites))return;
        takeParts(ps.docs);
      },liveErr));
      offs.push(fdb.collection("people").onSnapshot(snap=>{
        pplIds.clear();snap.docs.forEach(p=>pplIds.add(p.id));if(!snap.metadata.fromCache&&!pplReady){pplReady=true;if(["today","reflect"].includes(tab))setTimeout(render,0)}
        let mv=false;snap.docs.forEach(p=>{try{if(moveSeen(p,p.data()||{}))mv=true}catch(e){}});
        for(const w in movedTo)if(w!==me&&subs[w]){subs[w]();subs[w]=()=>{}}
        if(mv)render();
        snap.docs.forEach(p=>{if(movedTo[p.id]&&p.id!==me){if(!subs[p.id])subs[p.id]=()=>{};oldChat(p.id);return}const d=p.data()||{};if(d.name)names[p.id]=d.name;if(typeof d.email==="string"&&d.email.includes("@"))mails[p.id]=d.email.split("@")[0];try{presTake(p)}catch(e){}if(p.id===me||subs[p.id])return;
          subs[p.id]=fdb.collection("people/"+p.id+"/parts").onSnapshot(ps=>{let ch=ps.docChanges();{const vn=ch.filter(x=>x.doc.id.startsWith("vn-"));if(vn.length){vn.forEach(x=>{if(x.type!=="removed")VNC[p.id+"/"+x.doc.id.slice(3)]=x.doc.data()});ch=ch.filter(x=>!x.doc.id.startsWith("vn-"));if(!ch.length&&buddies[p.id])return}}{const ph=ch.filter(x=>x.doc.id.startsWith("ph-"));if(ph.length){ph.forEach(x=>picGot(x.doc.id.slice(3),x.type==="removed"?null:x.doc.data()));ch=ch.filter(x=>!x.doc.id.startsWith("ph-"));if(!ch.length&&buddies[p.id])return}}const vcc=ch.find(x=>x.doc.id==="call");if(vcc){try{vcPeerDoc(p.id,vcc.type==="removed"?null:vcc.doc.data())}catch(e){}ch=ch.filter(x=>x!==vcc);if(!ch.length&&buddies[p.id])return}const c=ch.find(x=>x.doc.id==="chat");if(c){try{chatIn(p.id,c.type==="removed"?null:c.doc)}catch(e){}if(ch.length===1&&buddies[p.id])return}else if(!CHAT[p.id])CHAT[p.id]={m:[],read:0};const X=assemble(ps.docs)||(ps.docs.length?fix(blank()):null);if(X){const fresh=!buddies[p.id];buddies[p.id]=X;takeDuoLogs();const lk=JSON.stringify(mgLock(X,p.id)),lkCh=lk!==(chatLockKey[p.id]||"null");chatLockKey[p.id]=lk;if(["today","duo"].includes(tab)||(fresh&&tab==="sleep")||(tab==="chat"&&!peek&&(fresh||lkCh))||(tab==="dharma"&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))))render()}},e=>{if(e&&e.code==="permission-denied")return;delete subs[p.id];liveErr(e)});
        });
        presPaint();
      },liveErr));
      };
      LIVE.relisten=()=>{if(me!==uid)return;unlistenAll();listenAll()};listenAll();
      presWrite(true);
    }catch(e){loading=false;if(e&&e.code==="permission-denied"){denied=true;S=blank()}render();setSync(e&&e.code==="permission-denied"?"This Google account isn't allowed. Ask Arjun to add it.":"Saved on this device, sync failed")}
  });
})();
