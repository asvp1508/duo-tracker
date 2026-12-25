/* One-time setup for alerts, done by whoever owns the Firebase project. Shows one step at a time.
   Step 1 saves S.vapid, step 5 saves S.pushUrl; the steps between happen on script.google.com. */
const PUSH_FILES=["1-main","2-people","3-texts","4-calls-and-test","5-due-dates","6-firestore","7-send"].map(n=>n+".gs");
let pushAt=0,pushText={};
const pushLoad=async names=>(await Promise.all(names.map(n=>fetch("push-sender/"+n).then(r=>{if(!r.ok)throw new Error(n);return r.text()})))).join("\n");
const pushLink=u=>`<a href="${u}" target="_blank" rel="noopener">${u}</a>`;
const PUSH_STEPS=[
 ()=>["Get the key",`<p>Open this and scroll to <b>Web Push certificates</b>: ${pushLink("https://console.firebase.google.com/project/"+FIREBASE_CONFIG.projectId+"/settings/cloudmessaging")}</p><p>Tap <b>Generate key pair</b>, copy the long key it shows, and paste it here.</p>
   <form data-form="vapid" class="row" autocomplete="off" style="gap:8px"><input name="k" class="grow" value="${esc(pushKey())}" placeholder="Key pair" aria-label="Web Push key"><button class="go">Save</button></form>`],
 ()=>["Make the sender",`<p>Open this, signed in with the Gmail that owns the Firebase project: ${pushLink("https://script.google.com/home/projects/create")}</p><p>Delete what's there, paste this in, and save.</p><button class="go" data-act="pushCopy" data-id="code">Copy script</button>`],
 ()=>["Give it its settings",`<p>In the same project, open <b>Project Settings</b> (the gear on the left) and tick <b>Show "appsscript.json" manifest file in editor</b>.</p><p>Go back to the <b>Editor</b>, open <b>appsscript.json</b>, delete what's there, paste this in, and save.</p><button class="go" data-act="pushCopy" data-id="manifest">Copy settings</button>`],
 ()=>["Run it once",`<p>Open <b>Code.gs</b>, pick <b>setup</b> in the menu at the top and tap <b>Run</b>. Allow the permissions. If Google says it isn't verified, tap <b>Advanced → Go to project</b>, since it's your own script.</p><p>The log at the bottom should end with <b>ALL GOOD</b>. If it shows an error instead, copy it to Claude.</p>`],
 ()=>["Connect it",`<p>Tap <b>Deploy → New deployment</b>. Click the gear and pick <b>Web app</b>. Execute as <b>Me</b>, access <b>Anyone</b>. Tap <b>Deploy</b>, copy the <b>Web app URL</b> and paste it here.</p>
   <form data-form="pushUrl" class="row" autocomplete="off" style="gap:8px"><input name="u" type="url" class="grow" value="${esc(pushUrl())}" placeholder="https://script.google.com/macros/s/…/exec" aria-label="Web app URL"><button class="go">Save</button></form>`]];
function pushSteps(){const n=PUSH_STEPS.length,i=Math.min(pushAt||(S.vapid?1:0),n-1),[t,h]=PUSH_STEPS[i]();
  return `<p>Texts, calls and due dates can ring your phone even when Duo is closed. It takes one setup, best done on a laptop.</p><div class="pushstep"><h3>Step ${i+1} of ${n}: ${t}</h3>${h}</div>
   <div class="row" style="margin-top:12px">${i?`<button data-act="pushStep" data-id="${i-1}">Back</button>`:""}${i<n-1?`<button data-act="pushStep" data-id="${i+1}">Next step</button>`:""}</div>`}
async function pushCopy(what){
  try{const tx=pushText[what]||(pushText[what]=await pushLoad(what==="code"?PUSH_FILES:["appsscript.json"]));await navigator.clipboard.writeText(tx);toast("Copied. Paste it into the script project")}
  catch(e){toast(pushText[what]?"Your browser blocked copying. Tap it once more":"Couldn't load the script. Check your connection")}}
