/* ---------- moving to a new Google account ----------
   The new account restores a backup from the old one, which writes people/<new>.was = <old uid>.
   Every app then hides the old profile and points its own data at the new uid.
   Once that's there, the old account can delete itself from Settings. */
let movedTo={};
const UID_RE=/^[\w-]{6,128}$/;
/* Old accounts get linked two ways: the new account writes people/<new>.was = <old> when it restores a backup,
   or anyone in the app taps "that's X's old account", which writes people/<me>.olds = {<old>: <new>} (2026-12-14:
   Dhiya's move never linked her old account, so Arjun saw "Dhiya & Durham", with the dead account's "Last seen",
   Call button and "Message Dhiya"). Either way every app hides the old profile, and its messages show as the new account's. */
function moveLink(w,to){
  if(!UID_RE.test(w)||!UID_RE.test(to)||w===to||movedTo[w]===to)return false;
  movedTo[w]=to;
  if(w!==me){delete buddies[w];delete names[w];
    if(S&&!loading&&JSON.stringify(S).includes(w))change(()=>{S=fix(JSON.parse(JSON.stringify(S).split(w).join(to)))})}
  return true;
}
function moveSeen(p,d){
  let mv=false;
  if(typeof d.was==="string"&&d.was!==p.id&&moveLink(d.was,p.id))mv=true;
  if(d.olds&&typeof d.olds==="object")for(const w in d.olds){const to=d.olds[w];if(typeof to==="string"&&movedTo[to]!==w&&moveLink(w,to))mv=true}
  return mv;
}
// whose messages a chat doc holds: an old account's count as its new account's
const chatFrom=id=>{let x=id;for(let i=0;i<4&&movedTo[x]&&movedTo[x]!==x;i++)x=movedTo[x];return x};
