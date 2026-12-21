let KQ_LENS_ON="krishna";
const kqLens=()=>KQ_LENS[KQ_LENS_ON]||KQ_LENS.krishna;
const kqTrOf=day=>KQ_TR[((day||1)-1)%18];
const kqLT=tr=>kqLens().t[tr.id];
/* which situation comes first changes by season, so season 2 opens on new ones; both of you see the same one on the same day */
const kqSitStart=sn=>((sn.num-1)*3)%6;
/* show options in a stable shuffled order (same for both of you), so the lens's pick isn't always on top */
function kqOrder(seed){let h=0;for(const c of seed)h=(h*31+c.charCodeAt(0))>>>0;const o=[0,1,2];for(let i=2;i>0;i--){h=(h*1103515245+12345)>>>0;const j=h%(i+1);[o[i],o[j]]=[o[j],o[i]]}return o}
const kqLean=(tr,i)=>{const s=kqLT(tr).s[i];return Array.isArray(s)?s[0]:0};
const kqView=(tr,i)=>{const s=kqLT(tr).s[i];return Array.isArray(s)?s[1]:s};
const kqGuna=w=>(KQ_G.find(g=>g[2].includes(w))||[""])[0];
const KQ_PAUSE=10*6e4;
const kqOf=X=>{const k=X&&X.kq||{};return {wk:k.wk||{},n:k.n||{},pz:k.pz||{},bet:k.bet||{},ver:k.ver||{},calls:Array.isArray(k.calls)?k.calls:[],ans:k.ans||{},steady:k.steady||{},boss:k.boss||{},nudged:k.nudged||{},pause:k.pause||null,skip:k.skip||"",tr:k.tr||{},wt:k.wt||{},call:k.call||{}}};
const kqMe=()=>{S.kq=Object.assign({wk:{},n:{},pz:{},bet:{},ver:{},calls:[],ans:{},steady:{},boss:{},nudged:{},tr:{},wt:{},call:{}},S.kq||{});["wk","n","pz","bet","ver","ans","steady","boss","nudged","tr","wt","call"].forEach(k=>{if(!S.kq[k]||typeof S.kq[k]!=="object")S.kq[k]={}});if(!Array.isArray(S.kq.calls))S.kq.calls=[];return S.kq};
const kqW=(K,w)=>K.wk[w]||{};
const kqWeekOf=d=>{const g=parseD(d).getDay();return addDays(d,g===0?-6:1-g)};
const kqDow=d=>parseD(d).getDay();
const kqBud=()=>buddyIds()[0]||"";
const kqBK=()=>{const b=kqBud();return b?kqOf(buddies[b]):null};
const kqDiff=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
const kqStreakAt=(K,d)=>{let n=0;while(K.n[d]){n++;d=addDays(d,-1)}return n};
const kqStreak=(K,X)=>{const t=today(X);return kqStreakAt(K,K.n[t]?t:addDays(t,-1))};
const kqMult=s=>s>=7?2:s>=3?1.5:1;
const kqReinsOf=(K,w)=>{for(let i=0;i<8;i++){const x=kqW(K,addDays(w,-7*i));if(x.reins!=null)return {t:x.reins,h:x.horse||""}}return {t:"",h:""}};
function kqRule(K,w,B){const own=kqW(K,w).self;if(own&&own.rule)return {...own,by:"self"};const g=B&&kqW(B,w).give;return g&&g.rule?{...g,by:"duo"}:null}
const kqStarted=K=>Object.keys(K.wk).length>0||Object.keys(K.n).length>0||Object.keys(K.tr||{}).length>0;
/* the Dharma tab went live on 9 Dec 2026, so nothing can start a season before then. A battlefield named mid-week used to
   count from the Sunday before its week, which backdated the season (Arjun saw "day 8" on 13 Dec instead of day 5). */
const KQ_LAUNCH="2026-12-09";
/* season: starts on the first day either of you played; 18 days each, then the next season begins */
function kqSeason(d){d=d||today();const all=[kqOf(S),...buddyIds().map(b=>kqOf(buddies[b]))].flatMap(K=>Object.keys(K.n).concat(Object.keys(K.tr),Object.keys(K.wk).filter(w=>K.wk[w].area).map(w=>K.wk[w].aAt?dayOf(K.wk[w].aAt):addDays(w,-1)).map(d=>d<KQ_LAUNCH?KQ_LAUNCH:d))).sort();
  if(!all.length)return {on:false,num:1,day:1,start:d};const f=all[0]<=d?all[0]:d,k=kqDiff(f,d),num=Math.floor(k/18);return {on:true,num:num+1,day:k%18+1,start:addDays(f,num*18)}}
const kqPhase=day=>KQ_PH.filter(p=>day>=p[0]).pop();
const kqDayOfSeason=d=>kqSeason(d).day;
