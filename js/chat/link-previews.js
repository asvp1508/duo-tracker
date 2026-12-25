/* ---------- link previews: looking a link up ----------
   Only the sender's app asks, once per link, right after sending. noembed.com knows YouTube, Spotify, TikTok and other video
   and music sites (free, no key). Everything else goes to microlink.io, whose free plan is a few new links a day per person;
   past that the link keeps its plain card. Neither gets anything but the link. */
const LP_PRIVATE=/(^|\.)(google\.com|forms\.gle|goo\.gl|instructure\.com|zoom\.us|office\.com|sharepoint\.com|dropbox\.com|icloud\.com|notion\.so|web\.app|localhost)$/;
const LP_MEDIA=/(^|\.)(youtube\.com|youtu\.be|vimeo\.com|spotify\.com|soundcloud\.com|tiktok\.com|ted\.com|flickr\.com)$/;
const lpAsk=u=>!S.lpOff&&!LP_PRIVATE.test(linkSite(u))&&!u.username&&!u.port&&!/^[\d.]+$/.test(u.hostname)&&!/token|secret|passw|signature|[?&](key|sig|auth|code|invite)=/i.test(u.search);
async function lpJson(url){const c=new AbortController(),t=setTimeout(()=>c.abort(),12e3);
  try{const r=await fetch(url,{signal:c.signal,credentials:"omit",referrerPolicy:"no-referrer"});return r.ok?await r.json():null}catch(e){return null}finally{clearTimeout(t)}}
async function lpFind(u){
  const q=encodeURIComponent(u.href);
  if(LP_MEDIA.test(linkSite(u))){const d=await lpJson("https://noembed.com/embed?url="+q);if(d&&d.title&&!d.error)return {t:d.title,s:[d.provider_name,d.author_name].filter(Boolean).join(" · "),i:d.thumbnail_url}}
  const d=await lpJson("https://api.microlink.io/?url="+q),x=d&&d.status==="success"&&d.data;
  return x&&x.title?{t:x.title,s:x.publisher,i:x.image&&x.image.url}:null}
async function lpGo(msg){
  const u=linkFirst(msg.x);if(!u||msg.s||!lpAsk(u))return;const who=me,d=await lpFind(u),mine=CHAT[me];
  if(!d||me!==who||!db||!mine||!mine.m.some(x=>x.id===msg.id))return;
  const i=/^https:\/\/\S{4,600}$/.test(d.i||"")?d.i:"",p={u:u.href,t:clip(d.t,140),s:clip(d.s||linkSite(u),50),i},up={[msg.id]:p};mine.lp={...mine.lp,[msg.id]:p};
  const keys=Object.keys(mine.lp);if(keys.length>250){const here=new Set(mine.m.map(x=>x.id));keys.filter(k=>!here.has(k)).forEach(k=>{up[k]=firebase.firestore.FieldValue.delete();delete mine.lp[k]})}
  chatRef().set({json:"[]",lp:up},{merge:true}).catch(()=>{});chatPaint()}
