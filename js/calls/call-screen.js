/* ---------- calls: the pages, laid out like Google Meet ----------
   #vcall sits outside render(), so the app redrawing underneath never touches the video. Each page is built once;
   js/calls/call-paint.js then only changes what's different. */
const VC_REACT=["💖","👍","🎉","👏","😂","😮","😢","🤔","👎"];
const vcBtn=(k,icon,label,cls="",key="")=>`<button type="button" class="vb ${cls}" data-vc="${k}" aria-label="${label}" title="${label}${key?` (${key})`:""}">${vcIcon(icon)}</button>`;
const vcFace=id=>`<div class="vcav" aria-hidden="true">${initial(id)}</div>`;
const vcTile=(k,id,name)=>`<div class="vtile ${k}" data-vt="${k}"${k==="me"?' role="button" tabindex="0" aria-label="Move your picture to another corner"':""}><video playsinline autoplay muted></video>${vcFace(id)}<span class="vname"><i class="vhand" hidden>✋</i>${name}</span><span class="vmoff" title="Muted" hidden>${vcIcon("micoff")}</span></div>`;
function vcRoomHtml(c){const nm=esc(firstName(c.peer)),K=/Mac|iPhone|iPad/.test(navigator.platform||"")?"⌘":"Ctrl+";
  return `<div class="vstage"><div class="vscr" data-vt="scr" hidden><video playsinline autoplay muted></video><span class="vname"></span></div>${vcTile("them",c.peer,nm)}${vcTile("me",me,"You")}<p class="vmsg" role="status"></p><div class="vfloats" aria-hidden="true"></div></div>
  <div class="vpop vreact" hidden>${VC_REACT.map(e=>`<button type="button" data-vre="${e}" aria-label="Send ${e}">${e}</button>`).join("")}</div>
  <div class="vpop vmore" hidden></div>
  <footer class="vfoot"><div class="vinfo"><span data-vclock></span><i></i><b>${nm}</b><span data-vct></span></div>
   <div class="vmid">${vcBtn("mic","mic","Turn off microphone","",K+"D")}${vcBtn("cam","cam","Turn off camera","",K+"E")}${vcCanShare()?vcBtn("share","share","Share your screen","wide"):""}${vcBtn("react","mood","Send a reaction")}${vcBtn("hand","hand","Raise hand","wide")}${vcBtn("more","more","More options")}${vcBtn("end","end","Leave call","end")}</div>
   <div class="vside">${vcBtn("chat","chat","Open Chat","plain")}${vcBtn("small","small","Make the call small","plain")}</div></footer>
  <div class="vmini">${vcBtn("mic","mic","Turn off microphone")}${vcBtn("big","small","Back to the full call")}${vcBtn("end","end","Leave call","end")}</div>`}
function vcIncHtml(c){const nm=esc(firstName(c.peer));
  return `<div class="vring">${vcFace(c.peer)}<h2>${nm}</h2><p>is calling you</p><div class="vpre">${vcBtn("mic","mic","Turn off microphone")}${vcBtn("cam","cam","Turn off camera")}</div><p class="vprehint"></p>
  <div class="vans"><button type="button" class="vno" data-vc="dec">${vcIcon("end")}Decline</button><button type="button" class="vyes" data-vc="acc">${vcIcon("call")}Join</button></div></div>`}
/* after a call: rejoin, or the way out when it never connected */
function vcOverHtml(o){const nm=esc(firstName(o.peer)),relay=o.fail.includes("relay"),key=!!vcTurnCfg(o.peer);
  const why=!o.fail?"":`<p>${key&&!relay?"The relay server didn't answer. Check the relay key in Settings → Calls.":key||relay?"One of your networks blocked the call. Try other Wi-Fi or phone data.":`Your networks won't let the two devices reach each other directly. A free relay key fixes that. One of you adds it once, for both.`}</p>`;
  return `<div class="vover"><h2>${esc(o.msg)}</h2>${o.dur?`<p>${o.dur} with ${nm}</p>`:""}${why}
  <div class="vobtns"><button type="button" class="vgo" data-vc="again">${o.dur?"Rejoin":"Call again"}</button><button type="button" class="vline" data-vc="home">Back to Duo</button></div>
  ${o.fail?`<div class="vobtns">${key?"":`<button type="button" class="vlink" data-vc="key">Add a relay key</button>`}<button type="button" class="vlink" data-vc="meet">Use Google Meet for now</button></div><small class="vcdiag">${esc(o.fail)}</small>`:""}</div>`}
async function vcMoreHtml(){const c=vc;if(!c)return "";let D=[];try{D=await navigator.mediaDevices.enumerateDevices()}catch(e){}
  const pick=(kind,label)=>{const L=D.filter(d=>d.kind===kind&&d.deviceId&&d.label),t=c.ms&&(kind==="audioinput"?c.ms.getAudioTracks():c.ms.getVideoTracks())[0],cur=t&&t.getSettings().deviceId;
    return L.length>1?`<label>${label}<select data-vpick="${kind}">${kind==="videoinput"&&!cur?'<option value="">Camera is off</option>':""}${L.map(d=>`<option value="${esc(d.deviceId)}"${d.deviceId===cur?" selected":""}>${esc(d.label)}</option>`).join("")}</select></label>`:""};
  const it=(k,icon,t,cls="")=>`<button type="button" class="${cls}" data-vc="${k}">${vcIcon(icon)}${t}</button>`;
  return (c.cam&&D.filter(d=>d.kind==="videoinput").length>1?it("flip","flip","Flip camera"):"")+it("hand","hand",c.hand?"Lower hand":"Raise hand","ph")
   +(vcCanShare()?it("share","share",c.sms?"Stop sharing":"Share your screen","ph"):"")+it("chat","chat","Open Chat","ph")+it("small","small","Make the call small","ph")+pick("audioinput","Microphone")+pick("videoinput","Camera")}
