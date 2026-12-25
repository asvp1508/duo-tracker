/* ---------- Talk with Duo: a live conversation (Dec 25) ----------
   JV.live = {link, play, micOff, ...} while the line is open. You can cut in any time. If no live model works, the basic
   voice (jarvis-talk.js) takes over. After 90 quiet seconds, or when the app is hidden, the mic and the line close. */
const lvWanted=()=>!!CO_.key&&!lsGet(".jvMute",0)&&lsGet(".jvLive",1)&&!!window.WebSocket;
function lvEnd(x){const l=x.live;x.live=null;x.liveTry=null;if(!l)return;clearInterval(l.tick);if(l.micOff)l.micOff();l.play.hush();l.link.close()}
/* true once it's talking; false means use the basic voice */
async function lvStart(x,first){const ctx=sndCtx();if(!ctx||!window.AudioWorkletNode)return false;x.note="";const run=x.liveTry={},ok=()=>JV===x&&x.liveTry===run;
  for(const model of await lvModels()){if(!ok())return true;const l={model,heard:false,owe:0,loud:0,last:Date.now(),text:""};
    l.play=lvPlayer(ctx,n=>{if(x.live===l){jvBeat(n);if(x.st!=="say"){x.st="say";jvPaint()}}},()=>lvQuiet(x,l));
    try{l.link=await lvLink(model,lvSystem(x),{msg:m=>{if(x.live===l&&JV===x)lvMsg(x,l,m)},gone:()=>{if(x.live===l&&JV===x)lvDrop(x,l)}})}
    catch(e){if(/key|quota|billing|credit/i.test(String(e))){x.note=/quota|billing|credit/i.test(String(e))?"The live voice hit its free limit, so this is the basic one.":"";return false}lvBad.add(model);continue}
    if(!ok()){l.link.close();return true}
    x.live=l;x.on=true;l.tick=setInterval(()=>lvCheck(x,l),500);l.link.send({realtimeInput:{text:x.queue||first||lvHello(x)}});x.queue="";
    lvMic(ctx,(b,n)=>lvBit(x,l,b,n)).then(off=>{if(x.live===l)l.micOff=off;else off()}).catch(c=>{if(x.live===l){x.note=VO_ERR[c]||VO_ERR.none;jvPaint()}});return true}
  return false}
function lvBit(x,l,b64,loud){if(x.live!==l)return;l.link.send({realtimeInput:{audio:{data:b64,mimeType:"audio/pcm;rate=16000"}}});if(l.play.busy())return;
  if(loud>.02){l.loud++;l.hush=0;jvBeat(Math.min(.8,loud*6));if(l.loud>12)l.last=Date.now()}else if(l.loud>12&&++l.hush>12){l.loud=0;if(!l.heard&&!l.owe)l.owe=Date.now()}else if(l.hush>12)l.loud=0;else l.hush=(l.hush||0)+1}
function lvCheck(x,l){if(l.play.busy()){l.last=Date.now();return}
  /* some live models open fine and then never hear a word */
  if(l.owe&&!l.heard&&Date.now()-l.owe>5e3){lvBad.add(l.model);lvEnd(x);return lvAgain(x,"(The line glitched and you missed what they said. Ask them, in a few words, to say it again.)")}
  if(x.leave&&Date.now()-l.last>5e3)return lvLeave(x);
  if(Date.now()-l.last>9e4){lvEnd(x);jvRest()}}
function lvMsg(x,l,m){const c=m.serverContent;if(m.toolCall){l.owe=0;l.heard=true;const F=m.toolCall.functionCalls||[],R=F.map(f=>lvCall(x,f));l.last=Date.now();l.spoke=F.some(f=>f.name==="end_talk");if(x.live!==l)return;l.link.send({toolResponse:{functionResponses:R}});l.did=true;jvPaint();return}
  if(!c)return;
  const u=c.inputTranscription&&c.inputTranscription.text,t=c.outputTranscription&&c.outputTranscription.text;l.last=Date.now();
  if(u){l.heard=true;l.owe=0;if(!l.mine){l.mine=true;x.heard="";if(!l.did)x.did=null}x.heard+=u;x.saidSince=(x.saidSince||"")+u;if(!l.play.busy())x.st="listen";jvPaint()}
  if(c.interrupted){l.play.hush();lvTurn(x,l);if(x.st==="say"){x.st="listen";jvPaint()}return}
  if(t){if(!l.text||l.done&&(l.mine||Date.now()-l.doneAt>600)){if(l.mine)x.log.push("Them: "+x.heard.trim());l.mine=false;l.did=false;l.done=false;l.text=""}l.text+=t;x.say=l.text.trim();jvPaint()}
  for(const p of c.modelTurn&&c.modelTurn.parts||[])if(p.inlineData&&/^audio\//.test(p.inlineData.mimeType||"audio/")){l.owe=0;l.spoke=true;l.play.add(p.inlineData.data)}
  if(c.turnComplete){lvTurn(x,l);l.over=true;if(!l.play.busy())lvQuiet(x,l)}else if(c.modelTurn)l.over=false}
/* its turn ended. A yes to a message only counts from here on, once it has been read out. */
function lvTurn(x,l){if(l.text&&!l.done)x.log.push("Duo: "+l.text.trim());l.done=true;l.doneAt=Date.now();const o=x.offer;if(o&&o.send&&!o.read){o.read=true;x.saidSince=""}}
function lvLeave(x){const f=x.leave;jvClose();if(f!==true)f()}
/* it finished talking */
function lvQuiet(x,l){if(x.live!==l||JV!==x||!l.over)return;if(x.leave&&l.spoke)return lvLeave(x);x.st="listen";x.on=true;jvPaint()}
/* the line closed by itself: they run out after about 15 minutes, and sometimes just drop */
function lvDrop(x,l){if(x.leave)return lvLeave(x);lvEnd(x);jvRest()}
async function lvAgain(x,first){x.st="think";jvPaint();const ok=await lvStart(x,first);if(JV===x&&!ok){x.basic=true;jvTell("Say that again?")}}
/* typed words, or a tapped Yes / No */
function lvSay(x,text,shown){const l=x.live;l.play.hush();l.last=Date.now();x.heard=shown??text;x.did=null;x.st="think";l.mine=true;x.saidSince=(x.saidSince||"")+" "+text;jvPaint();l.link.send({realtimeInput:{text}})}
function lvTap(x,yes){const o=x.offer;if(o&&o.send){const r=yes?lvSend(x):{done:"cancelled, not sent"};x.offer=null;return lvSay(x,`(They tapped ${yes?"Yes":"No"} on the message: ${r.done||r.error}. Don't call send_message.)`,yes?"Yes":"No")}lvSay(x,yes?"yes":"no")}
