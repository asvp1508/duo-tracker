/* ---------- workouts and sleep from the Glow-Up app (Jan 2) ----------
   Glow-Up is a separate app on the same Google account. When its "Show in Duo Tracker" switch is on, it keeps one small
   document, people/<me>/private/glow-duo: {v,on,workouts:{"2027-01-04":{w:"A",mins:31}},nights:{"2027-01-05":{bed,wake}}}.
   This copies new ones into Gym and Sleep, once each. Duo's own entry for a night always stays, and something you delete
   here doesn't come back. Nothing is ever written to that document from here. */
const GU_DAYS=14;let guDoc=null;
const guListen=()=>rfCol().onSnapshot(ps=>{
  const d=ps.docs.find(x=>x.id==="glow-duo");guDoc=d?d.data():null;guTake();
},()=>{});
function guNew(){
  const got=new Set(S.gotDuo||[]),from=addDays(today(),-GU_DAYS),ok=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d>=from&&d<=calToday(),hm=t=>/^\d\d:\d\d$/.test(t||"");
  const fresh=(list,key)=>Object.entries(list||{}).filter(([d,x])=>x&&ok(d)&&!got.has(key+d));
  const moves=fresh(guDoc.workouts,"glow-w-").filter(([d])=>!movesOf(S).some(m=>m.id==="glow-w-"+d))
    .map(([d,x])=>({id:"glow-w-"+d,date:d,kind:"strength",type:"Workout "+String(x.w||"").slice(0,1),min:Math.min(600,Math.max(0,Math.round(+x.mins||0)))}));
  const nights=fresh(guDoc.nights,"glow-n-").filter(([d,x])=>hm(x.bed)&&hm(x.wake)&&!S.sleep.some(e=>e.date===d)&&!(S.abed&&d===calToday()))
    .map(([d,x])=>({id:"glow-n-"+d,date:d,bed:x.bed,wake:x.wake,q:3}));
  return {moves,nights};
}
function guTake(){
  if(!me||loading||!guDoc||!guDoc.on)return;
  const {moves,nights}=guNew(),n=moves.length+nights.length;if(!n)return;
  const what=[moves.length?(moves.length>1?moves.length+" workouts":moves[0].type):"",nights.length?(nights.length>1?nights.length+" nights of sleep":"your sleep"):""].filter(Boolean).join(" and ");
  change(()=>{S.moves=movesOf(S).concat(moves);S.sleep=S.sleep.concat(nights);S.gotDuo=[...(S.gotDuo||[]),...moves.concat(nights).map(x=>x.id)].slice(-50)},"Added from Glow-Up: "+what);
}
