/* ---------- call relay servers (TURN) + connection details ----------
   Most calls go straight from one device to the other. School, work and phone networks often block that, so those calls need a
   relay server: the Metered key either duo saved in Settings → Calls (S.turn = {app, key}, free account at metered.ca).
   The app fetches short-lived logins with it. The shared no-key relay (Open Relay) was dropped on Dec 25: it never answered from
   Arjun's own computer, and waiting for it held up every call by 6 seconds. */
const TURN_APP_RE=/^[a-z0-9-]{2,40}$/,TURN_KEY_RE=/^[A-Za-z0-9_-]{10,80}$/;
/* my key, else my duo's (it's in their synced data, which only the two of us can read) */
function vcTurnCfg(peer){const ok=t=>t&&TURN_APP_RE.test(t.app||"")&&TURN_KEY_RE.test(t.key||"");return [S.turn,peer&&buddies[peer]&&buddies[peer].turn,...buddyIds().map(b=>buddies[b]&&buddies[b].turn)].find(ok)||null}
async function vcMetered(peer){const t=vcTurnCfg(peer);if(!t)return [];
  try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),4000);
    const r=await fetch("https://"+t.app+".metered.live/api/v1/turn/credentials?apiKey="+encodeURIComponent(t.key),{signal:ctl.signal,cache:"no-store"});clearTimeout(to);
    const a=r.ok?await r.json():[];return Array.isArray(a)?a.filter(s=>s&&s.urls):[]}catch(e){return []}}
async function vcIce(peer){return [{urls:["stun:stun.l.google.com:19302","stun:stun.cloudflare.com:3478"]},...await vcMetered(peer)]}
const vcTypes=sdp=>[...new Set((String(sdp).match(/ typ (host|srflx|prflx|relay)/g)||[]).map(x=>x.slice(5)))].join(",")||"none";
/* Short "how far did it get" line shown while connecting and in the error, so a failed call can be diagnosed from a screenshot.
   host = same network, srflx = through the router, relay = through a relay server. No relay on either side = the relay servers didn't answer. */
function vcDiag(c){if(!c||!c.pc)return "";const pc=c.pc,mine=pc.localDescription?vcTypes(pc.localDescription.sdp):"none",them=pc.remoteDescription?vcTypes(pc.remoteDescription.sdp):"waiting";
  return "net "+(pc.iceConnectionState||"?")+" · you: "+mine+" · them: "+them+(vcTurnCfg(c.peer)?" · key":"")}
/* No answer from the network 25 s after both sides have each other's details: stop instead of sitting on "Connecting…". */
function vcConnWatch(c){clearTimeout(c.connT);c.connT=setTimeout(()=>{if(vc===c&&!c.live){const d=vcDiag(c);vcEnd(true,"Couldn't connect the call",{fail:d})}},25e3)}
/* Settings → Calls fields. Either of you saving one is enough: both phones use it. */
const turnFields=()=>{const t=S.turn||{},bt=!S.turn&&vcTurnCfg();return `<details${t.app||bt?"":" open"}><summary><b>Call relay key</b> <span class="mute">${t.app?"saved":bt?"using "+esc(chatWho())+"'s":"needed when calls get stuck on Connecting…"}</span></summary>
 <p class="mute" style="font-size:13px">Free, about 2 minutes: sign up at metered.ca (no card), open TURN Server → copy your app name (the bit before .metered.live) and an API key.</p>
 <label>App name<br><input name="turnApp" value="${esc(t.app||"")}" placeholder="e.g. duotracker" autocapitalize="off" spellcheck="false"></label>
 <label>API key<br><input name="turnKey" value="${esc(t.key||"")}" autocapitalize="off" spellcheck="false"></label></details>`};
