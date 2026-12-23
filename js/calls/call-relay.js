/* ---------- voice call relay servers (TURN) + connection details ----------
   Direct calls fail on many home routers, so calls also use relay servers.
   1. A Metered relay key, if either duo saved one in Settings → Calls (S.turn = {app, key}).
      Free account at metered.ca, 500 MB a month, about 10 hours of relayed voice. The app fetches short-lived logins with it.
   2. Open Relay's free shared server as a fallback (2026-12-19). On Dec 22 calls still sat on "Connecting…", so it may be down or full.
   Open Relay's static auth: username "<expiry>:<name>", password = base64 HMAC-SHA1(secret, username). */
const VC_TURN={host:"staticauth.openrelay.metered.ca",secret:"openrelayprojectsecret"};
const TURN_APP_RE=/^[a-z0-9-]{2,40}$/,TURN_KEY_RE=/^[A-Za-z0-9_-]{10,80}$/;
/* my key, else my duo's (it's in their synced data, which only the two of us can read) */
function vcTurnCfg(peer){const ok=t=>t&&TURN_APP_RE.test(t.app||"")&&TURN_KEY_RE.test(t.key||"");return [S.turn,peer&&buddies[peer]&&buddies[peer].turn,...buddyIds().map(b=>buddies[b]&&buddies[b].turn)].find(ok)||null}
async function vcMetered(peer){const t=vcTurnCfg(peer);if(!t)return [];
  try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),4000);
    const r=await fetch("https://"+t.app+".metered.live/api/v1/turn/credentials?apiKey="+encodeURIComponent(t.key),{signal:ctl.signal,cache:"no-store"});clearTimeout(to);
    const a=r.ok?await r.json():[];return Array.isArray(a)?a.filter(s=>s&&s.urls):[]}catch(e){return []}}
async function vcOpenRelay(){try{const user=Math.floor(Date.now()/1e3+86400)+":duo",enc=new TextEncoder(),k=await crypto.subtle.importKey("raw",enc.encode(VC_TURN.secret),{name:"HMAC",hash:"SHA-1"},false,["sign"]),
    sig=new Uint8Array(await crypto.subtle.sign("HMAC",k,enc.encode(user))),cred=btoa(String.fromCharCode(...sig)),h=VC_TURN.host;
    return [{urls:["turn:"+h+":80","turn:"+h+":80?transport=tcp","turn:"+h+":443","turn:"+h+":443?transport=tcp","turns:"+h+":443?transport=tcp"],username:user,credential:cred}]}catch(e){return []}}
async function vcIce(peer){const [m,o]=await Promise.all([vcMetered(peer),vcOpenRelay()]);
  return [{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302"]},...m,...o]}
const vcTypes=sdp=>[...new Set((String(sdp).match(/ typ (host|srflx|prflx|relay)/g)||[]).map(x=>x.slice(5)))].join(",")||"none";
/* Short "how far did it get" line shown while connecting and in the error, so a failed call can be diagnosed from a screenshot.
   host = same network, srflx = through the router, relay = through a relay server. No relay on either side = the relay servers didn't answer. */
function vcDiag(c){if(!c||!c.pc)return "";const pc=c.pc,mine=pc.localDescription?vcTypes(pc.localDescription.sdp):"none",them=pc.remoteDescription?vcTypes(pc.remoteDescription.sdp):"waiting";
  return "net "+(pc.iceConnectionState||"?")+" · you: "+mine+" · them: "+them+(vcTurnCfg(c.peer)?" · key":"")}
/* No answer from the network 25 s after both sides have each other's details: stop instead of sitting on "Connecting…". */
function vcConnWatch(c){clearTimeout(c.connT);c.connT=setTimeout(()=>{if(vc===c&&!c.live){const d=vcDiag(c);vcEnd(true,"Couldn't connect the call. "+(d.includes("relay")?"Your networks blocked it.":"The relay servers didn't answer: add a relay key in Settings → Calls.")+" ("+d+")")}},25e3)}
/* Settings → Calls fields. Either of you saving one is enough: both phones use it. */
const turnFields=()=>{const t=S.turn||{},bt=!S.turn&&vcTurnCfg();return `<details${t.app||bt?"":" open"}><summary><b>Call relay key</b> <span class="mute">${t.app?"saved":bt?"using "+esc(chatWho())+"'s":"needed if in-app calls get stuck on Connecting…"}</span></summary>
 <p class="mute" style="font-size:13px">Free, about 2 minutes: sign up at metered.ca (no card), open TURN Server → copy your app name (the bit before .metered.live) and an API key.</p>
 <label>App name<br><input name="turnApp" value="${esc(t.app||"")}" placeholder="e.g. duotracker" autocapitalize="off" spellcheck="false"></label>
 <label>API key<br><input name="turnKey" value="${esc(t.key||"")}" autocapitalize="off" spellcheck="false"></label></details>`};
