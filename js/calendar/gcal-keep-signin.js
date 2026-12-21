/* ---------- Google Calendar sign-in kept across reloads ----------
   Google's calendar permission lasts about an hour. It used to be lost on every reload; now it's kept on this device
   until it runs out (.gtok), so syncing keeps working when you reopen the app within the hour. */
function gTokSave(){try{if(gTok&&gExp>Date.now())lsSet(".gtok",{t:gTok,e:gExp,u:me})}catch(e){}}
function gTokLoad(){try{const v=lsGet(".gtok",null);if(v&&v.u===me&&v.e>Date.now()+6e4&&!gTok){gTok=v.t;gExp=v.e}}catch(e){}}
setInterval(()=>{if(gTok)gTokSave()},3e4);
