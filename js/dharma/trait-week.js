/* ---------- One trait a week (from Monday 14 Dec 2026) ----------
   Each Monday-to-Sunday week works one trait instead of one a day. You pick next week's on the weekend; if you don't,
   it's the next one in line you haven't done yet this round. Days 1-2 notice it, 3-5 do it on purpose, 6 take it where
   it's hard, 7 look back. One situation opens each day Mon to Sat (missed ones stay open to catch up).
   Data: S.kq.wt{<monday>:traitId} (only weeks you picked), S.kq.wk[w].act (your one action that week). Older days keep the 18-day season. */
const KQ_WSTART="2026-12-14";
const kqIsWk=d=>(d||today())>=KQ_WSTART;
const kqWD=d=>kqDiff(kqWeekOf(d),d)+1;
const KQ_ST=[[1,"Notice it","Days 1-2"],[3,"Do it on purpose","Days 3-5"],[6,"Where it's hard","Day 6"],[7,"Look back","Sunday"]];
const kqStage=wd=>KQ_ST.filter(s=>wd>=s[0]).pop();
const kqTrById=id=>KQ_TR.find(x=>x.id===id);
/* every week from the start up to w: its trait, whether you picked it, its place in the round */
function kqWeeks(K,w){const out=[];let used=new Set(),num=1,last=-1;
  for(let x=KQ_WSTART;x<=w;x=addDays(x,7)){if(used.size>=18){used=new Set();num++}
    let tr=K.wt[x]&&kqTrById(K.wt[x]),picked=!!tr;
    if(!tr){for(let k=1;k<=18;k++){const c=KQ_TR[(last+k+18)%18];if(!used.has(c.id)){tr=c;break}}}
    used.add(tr.id);last=KQ_TR.indexOf(tr);out.push({w:x,tr,picked,n:used.size,num,used:new Set(used)})}
  return out}
const kqWI=(K,w)=>kqWeeks(K,w<KQ_WSTART?KQ_WSTART:w).pop();
/* the trait a given day counts toward */
const kqTrOn=(d,K)=>kqIsWk(d)?kqWI(K||kqOf(S),kqWeekOf(d)).tr:kqTrOf(kqDayOfSeason(d));
/* doubles: pauses in the middle stretch, reins at the end */
const kqPzX=d=>kqIsWk(d)?(kqWD(d)>=3&&kqWD(d)<=5?2:1):(()=>{const sd=kqDayOfSeason(d);return sd>=7&&sd<13?2:1})();
const kqRnX=d=>kqIsWk(d)?(kqWD(d)>=6?2:1):(kqDayOfSeason(d)>=13?2:1);
/* your answers to this week's trait, gathered across the week's days */
function kqWAns(K,w,id){const a={};for(let i=0;i<7;i++){const q=K.tr[addDays(w,i)];if(q&&q.t===id)Object.assign(a,q.a||{})}return a}
/* what the day asks of you, by stage */
function kqStageDo(tr,wd,act){const n=tr.n.toLowerCase(),A=act||tr.do;
  return wd<=2?[`Just notice it. Catch the moments today where ${n} was on the line. No fixing yet.`,`Did you catch a moment where ${n} was on the line?`]
   :wd<=5?[A,tr.ask]:wd===6?[`Take it where it's hardest: ${A.replace(/^./,c=>c.toLowerCase())}`,`Did you do it even where it was hard?`]
   :[`Look back: where did ${n} show up this week, and where didn't it?`,tr.ask]}
