/* ---------- gym: the exercises under each body part (Jan 2) ----------
   PARTS has the ones Duo starts with. S.gymList keeps your own version of a body part once you change it:
   {Chest:["Bench press","Cable fly"]}. A body part that isn't in there still uses the starting list. */
const EX_MAX=40;
const exClean=n=>String(n||"").trim().replace(/\s+/g," ").slice(0,50);
const exSame=(a,b)=>exClean(a).toLowerCase()===exClean(b).toLowerCase();
const exOwn=(p,X)=>{const L=((X||S).gymList||{})[p];return Array.isArray(L)?L:null};
/* two devices editing at once can leave the same name in twice, so doubles are dropped here */
function exList(p,X){const L=exOwn(p,X)||PARTS[p]||[];return L.filter((e,i)=>e&&L.findIndex(x=>exSame(x,e))===i)}
/* a body part whose list has this exercise; your own lists count before the starting ones */
function exPart(n){const P=Object.keys(PARTS),has=L=>L.some(e=>exSame(e,n));return P.find(p=>has(exList(p)))||P.find(p=>has(PARTS[p]))||""}
const exSave=(p,L)=>{S.gymList={...(S.gymList||{}),[p]:L}};
/* renaming can carry the sets you logged, and a heaviest-lift goal, over to the new name so the progress stays in one piece */
const exLogged=n=>S.sets.filter(s=>exSame(s.ex,n)).length;
function exRename(p,old,name,logs){const part=partOf({ex:old});
  exSave(p,exList(p).map(e=>exSame(e,old)?name:e));if(!logs)return;
  S.sets.forEach(s=>{if(exSame(s.ex,old)){if(!s.part&&part)s.part=part;s.ex=name}});
  S.goals.forEach(g=>{if(g.src==="lift"&&exSame(g.sub,old))g.sub=name})}
