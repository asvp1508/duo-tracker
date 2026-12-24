/* ---------- Face ID / fingerprint: the device part ----------
   The lock opens with your passcode, so the passcode itself is what has to stay safe. A passkey made on this device
   gives out a secret (WebAuthn's "prf") only after Face ID, Touch ID, Windows Hello or a fingerprint passes. That secret
   scrambles the passcode, and only the scrambled copy is kept, on this device alone. A browser that can't give the
   secret doesn't get a weaker version: it stays on the passcode. */
let faceCan=false;
const faceCheck=(async()=>{try{faceCan=!!(window.isSecureContext&&window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){}})();
const faceBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const faceRand=n=>crypto.getRandomValues(new Uint8Array(n));
const faceOS=()=>{const u=navigator.userAgent;return /iPhone/.test(u)?"iPhone":/iPad/.test(u)||/Mac/.test(u)&&navigator.maxTouchPoints>1?"iPad":/Android/.test(u)?"Android":/Mac/.test(u)?"Mac":/Windows/.test(u)?"Windows":""};
const faceName=()=>({iPhone:"Face ID",iPad:"Face ID or Touch ID",Mac:"Touch ID",Windows:"Windows Hello"})[faceOS()]||"face or fingerprint";
const faceSecret=c=>{const r=c&&c.getClientExtensionResults();return r&&r.prf&&r.prf.results&&r.prf.results.first||null};
async function faceAes(secret,use){const k=await crypto.subtle.importKey("raw",secret,"HKDF",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:new Uint8Array(32),info:new TextEncoder().encode("duo-face|"+me)},k,{name:"AES-GCM",length:256},false,[use])}
/* A new request cancels one still waiting, because browsers allow only one at a time. */
let faceWait=null;
async function faceCall(kind,publicKey){if(faceWait)faceWait.abort();const w=faceWait=new AbortController();
  try{return await navigator.credentials[kind]({publicKey,signal:w.signal})}finally{if(faceWait===w)faceWait=null}}
async function faceRead(id,salt){const c=await faceCall("get",{challenge:faceRand(32),userVerification:"required",timeout:6e4,
  allowCredentials:[{type:"public-key",id:faceBytes(id),transports:["internal"]}],extensions:{prf:{eval:{first:faceBytes(salt)}}}});return faceSecret(c)}
/* Each device has its own passkey id: a shared one would make a new device's passkey replace the others in iCloud Keychain. */
async function faceMake(salt){let uid=lsGet(".faceId",null);if(!uid){uid=rlB64(faceRand(16));lsSet(".faceId",uid)}
  const label="Duo Tracker"+(faceOS()?" on "+faceOS():"");
  const c=await faceCall("create",{challenge:faceRand(32),rp:{name:"Duo Tracker"},user:{id:faceBytes(uid),name:label,displayName:label},
    pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],timeout:6e4,attestation:"none",
    authenticatorSelection:{authenticatorAttachment:"platform",residentKey:"preferred",userVerification:"required"},extensions:{prf:{eval:{first:faceBytes(salt)}}}});
  const id=rlB64(c.rawId);
  try{const secret=faceSecret(c)||await faceRead(id,salt);if(!secret)throw{name:"NoSecret"};return{id,secret}}catch(e){faceForget(id);throw e}}
/* Asks the password manager to drop a passkey we no longer use (newer browsers only). */
function faceForget(id){try{const f=PublicKeyCredential.signalUnknownCredential;if(f)f.call(PublicKeyCredential,{rpId:location.hostname,credentialId:id.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}).catch(()=>{})}catch(e){}}
