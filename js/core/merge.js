/* ---------- putting two devices' changes together ----------
   merge3(base, mine, theirs, newer): base = the last copy both devices agreed on. What only one side changed is kept, from either side.
   Lists go item by item (by id), so two added to-dos both stay and a deleted one stays deleted unless the other side edited it.
   When both sides changed the same single value, the newer save wins (newer = mine is the newer one). */
const mObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
function mEq(a,b){
  if(a===b)return true;if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
  if(Array.isArray(a))return a.length===b.length&&a.every((x,i)=>mEq(x,b[i]));
  const k=new Set([...Object.keys(a),...Object.keys(b)]);for(const x of k)if(!mEq(a[x],b[x]))return false;return true}
/* a running timer and friends: one thing, and once either device stopped it, it's stopped */
const M_ONE=new Set(["timer","paused","brk","sess"]);
/* the same thing can be added on both devices under two ids: a Canvas date, a night, a stopped timer */
const M_SAME={events:x=>x.extId,sleep:x=>x.date,time:x=>x.start&&x.start+"|"+x.cat};
function merge3(base,mine,theirs,newer,name){
  if(mEq(mine,theirs)||mEq(theirs,base))return mine;
  if(mEq(mine,base))return theirs;
  if(M_ONE.has(name)&&!(mObj(mine)&&mObj(theirs)&&mine.start===theirs.start)){
    if(base&&(!mine||!theirs)){const left=mine||theirs;return left&&left.start===base.start?null:left}
    return mine&&theirs?(newer?mine:theirs):mine||theirs}
  if(Array.isArray(mine)&&Array.isArray(theirs))return mList(Array.isArray(base)?base:[],mine,theirs,newer,name);
  if(mObj(mine)&&mObj(theirs)){const b=mObj(base)?base:{},out={};
    for(const k of new Set([...Object.keys(theirs),...Object.keys(mine)])){
      const v=name==="water"&&[mine[k],theirs[k]].every(Number.isFinite)?Math.max(0,mine[k]+theirs[k]-(b[k]||0)):merge3(b[k],mine[k],theirs[k],newer,k);
      if(v!==undefined)out[k]=v}
    return out}
  if(mine===undefined)return theirs;if(theirs===undefined)return mine;
  return newer?mine:theirs}
function mList(base,mine,theirs,newer,name){
  const all=[base,mine,theirs],ids=all.every(l=>l.every(x=>mObj(x)&&x.id));
  if(!ids){
    if(base.length&&mine.length===base.length&&theirs.length===base.length)return mine.map((x,i)=>merge3(base[i],x,theirs[i],newer));
    if(all.some(l=>l.some(x=>typeof x==="number")))return newer?mine:theirs}
  const key=ids?x=>x.id:x=>JSON.stringify(x),[B,M,T]=all.map(l=>new Map(l.map(x=>[key(x),x])));
  if(M.size<mine.length||T.size<theirs.length)return newer?mine:theirs;
  const out=[];
  for(const [k,t] of T){const m=M.get(k),b=B.get(k);if(m!==undefined)out.push(ids?merge3(b,m,t,newer):m);else if(b===undefined||!mEq(t,b))out.push(t)}
  /* mine that they don't have: new or edited here, put back after the item it stood behind */
  let prev=null;for(const [k,m] of M){const b=B.get(k);
    if(!T.has(k)){if(b!==undefined&&mEq(m,b))continue;out.splice(prev===null?0:out.findIndex(x=>key(x)===prev)+1,0,m)}prev=k}
  const same=ids&&M_SAME[name];if(!same)return out;
  const win=new Map(),pref=newer?M:T;for(const x of out){const s=same(x);if(s&&(!win.has(s)||!pref.has(win.get(s))&&pref.has(x.id)))win.set(s,x.id)}
  return out.filter(x=>{const s=same(x);return !s||win.get(s)===x.id||[...B.values()].some(b=>b.id===x.id)})}
