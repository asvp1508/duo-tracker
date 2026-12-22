/* ---------- end-to-end encryption for reflections (Dec 21) ----------
   Entries are sealed on your device before they go to Firestore, so nobody who can open the Firebase console (the
   project owner included) can read them. A random 256-bit AES-GCM key encrypts every entry; that key is stored in
   people/<uid>/private/key only wrapped (AES-GCM) under a key made from YOUR passcode (PBKDF2-SHA256, own salt).
   The passcode never leaves the device. Entry doc: {date, updated, k:<key id>, iv, ct}; mood and all text are inside ct,
   bound to your uid + the date. Only the date and save time are readable outside. Unwrapped keys live in memory only.
   Old plaintext docs are re-saved sealed as soon as the key is open. Forgetting the passcode: Reset with Google makes a
   NEW key; entries this device still has cached are re-sealed with it, anything else stays sealed under the old key
   ({old:[...]} keeps its wrap) and opens again only if you remember the old passcode. Nobody can recover it otherwise.
   Docs without a date (lock, key, push, coach, ai...) are never treated as entries. */
let rfMig={},RK={},rkCur="",rkDoc=null,rkKnown=false,rkCode="",rkStale=false,rkGo=null,rfDocs={},rfLost={},rfQ=Promise.resolve();
const rkTE=s=>new TextEncoder().encode(s),rkB=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rkId=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(b=>b.toString(16).padStart(2,"0")).join("");
const rkRef=()=>rfCol().doc("key");
async function rkKek(code,ks,it){const k=await crypto.subtle.importKey("raw",rkTE(code),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:rkB(ks),iterations:it},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function rkWrap(code,key,kid){const raw=await crypto.subtle.exportKey("raw",key),ks=rlB64(crypto.getRandomValues(new Uint8Array(16))),it=300000,iv=crypto.getRandomValues(new Uint8Array(12));
  return {kid,ks,it,iv:rlB64(iv),w:rlB64(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:rkTE("duo-key|"+kid)},await rkKek(code,ks,it),raw))}}
async function rkUnwrap(code,w){try{if(!w||!w.w)return null;const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:rkB(w.iv),additionalData:rkTE("duo-key|"+w.kid)},await rkKek(code,w.ks,+w.it||300000),rkB(w.w));
  return await crypto.subtle.importKey("raw",raw,"AES-GCM",true,["encrypt","decrypt"])}catch(e){return null}}
const rkNew=()=>crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt","decrypt"]);
async function rfSeal(x,d){const iv=crypto.getRandomValues(new Uint8Array(12)),pt=rkTE(JSON.stringify({mood:x.mood||"",went:x.went||"",change:x.change||"",text:x.text||""}));
  return {date:d,updated:x.updated||0,k:rkCur,iv:rlB64(iv),ct:rlB64(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:rkTE("duo-refl|"+me+"|"+d)},RK[rkCur],pt))}}
async function rfOpenDoc(c,d){const key=RK[c.k];if(!key)return null;try{const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:rkB(c.iv),additionalData:rkTE("duo-refl|"+me+"|"+d)},key,rkB(c.ct))));return o&&typeof o==="object"?o:null}catch(e){return null}}
