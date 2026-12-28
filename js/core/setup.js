/* Dharma is put away for now (Dec 28), until its revamp. true brings back the tab, its Today cards, day guide steps and the rest.
   Everyone's Dharma data (S.kq) stays saved either way. */
const DHARMA_ON=false;
const TABS=[["today","Today"],["duo","Duo"],["chat","Chat"],...(DHARMA_ON?[["dharma","Dharma"]]:[]),["study","Study"],["cards","Flashcards"],["calendar","Calendar"],["todo","To-do"],["food","Food"],["gym","Gym"],["sleep","Sleep"],["time","Time"],["skills","Skills"],["goals","Goals"],["money","Money"],["stats","Stats"],["reflect","Reflect"],["movie","Movie"],["grades","Grades"],["college","College"],["settings","Settings"],["me","Me"]];
const CATS=["Study","Class","Gym","Work","Sleep","Social","Phone / screens","Chores","Other"];
const LOGS=["food","sets","time","sleep"];
let KEY="duoTracker.v1";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const dk=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parseD=s=>{const[y,m,d]=String(s).split("-").map(Number);return new Date(y,(m||1)-1,d||1)};
/* "today" is each person's own day: it rolls over at their S.dayStart hour (default 3 AM), so a 1:30 AM session still counts for the day before */
const dayStartH=X=>{const h=Number((X||S).dayStart);return Number.isInteger(h)&&h>=0&&h<=6?h:3};
const dayOf=(ms,X)=>{const d=new Date(ms);if(d.getHours()<dayStartH(X))d.setDate(d.getDate()-1);return dk(d)};
const today=X=>dayOf(Date.now(),X);
const calToday=()=>dk(new Date());
const hourTxt=h=>h===0?"Midnight":h+" AM";
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return dk(d)};
const dayBegin=(s,X)=>{const d=parseD(s);d.setHours(dayStartH(X));return d.getTime()};
const daysUntil=(s,X)=>Math.round((parseD(s)-parseD(today(X)))/864e5);
const uid=()=>Math.random().toString(36).slice(2,10);
const fmtDur=ms=>{const m=Math.round(ms/6e4);return m<60?m+"m":Math.floor(m/60)+"h "+pad(m%60)+"m"};
/* "23:30" as people say it, 11:30 PM */
const clock12=t=>{const[h,m]=String(t||"").split(":").map(Number);return Number.isFinite(h)&&Number.isFinite(m)?(h%12||12)+":"+pad(m)+(h%24<12?" AM":" PM"):String(t||"")};
/* sums of typed or scanned amounts, without 30.299999999999997 */
const tidy=n=>Math.round((+n||0)*10)/10;
const fmtClock=ms=>{const s=Math.max(0,Math.floor(ms/1e3));return Math.floor(s/3600)+":"+pad(Math.floor(s/60)%60)+":"+pad(s%60)};
/* remembered per date: formatting is slow and a render asks for the same few dates hundreds of times */
const NICE={},niceDate=s=>NICE[s]||(NICE[s]=parseD(s).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"}));
const whenTxt=n=>n===0?"today":n===1?"tomorrow":n<0?(-n)+"d ago":"in "+n+" days";
const inLast=(date,days,X)=>{const n=daysUntil(date,X);return n<=0&&n>-days};
/* Weeks run Sunday to Saturday on the app's day clock (a day starts at 3 AM), so a week starts 3 AM Sunday and
   every weekly score starts fresh then. Nothing is deleted: last week's logs just fall in last week's window.
   win(X,n) gives a window of days {a,b} (inclusive date keys): a number n = the last n days up to today,
   "wk" = this week so far (Sunday to today), "lwk" = last week (Sunday to Saturday).
   (Dharma keeps its own Monday weeks: kqWeekOf.) */
const wkOf=d=>addDays(d,-parseD(d).getDay());
const win=(X,n)=>{if(n&&typeof n==="object")return n;const t=today(X);if(n==="wk")return {a:wkOf(t),b:t};if(n==="lwk"){const m=wkOf(t);return {a:addDays(m,-7),b:addDays(m,-1)}}return {a:addDays(t,-n+1),b:t}};
const inWin=(d,w)=>!!d&&d>=w.a&&d<=w.b;
const winDays=w=>{const a=[];for(let d=w.a;d<=w.b;d=addDays(d,1))a.push(d);return a};

const blank=()=>({subjects:[],events:[],todos:[],food:[],sets:[],moves:[],time:[],sleep:[],skills:[],goals:[],water:{},nudges:[],seenNudge:0,care:[],duoLogs:[],gotDuo:[],studyGoal:120,dayStart:3,gcalOn:false,gcalDel:[],canvasMap:{},
  foodGoal:{kcal:2400,p:150},waterGoal:8,sleepGoal:8,unit:"kg",nick:"",timer:null,paused:null,updated:0});
const fix=x=>Object.assign(blank(),x||{});
let S=blank(),authUser=null,authReady=false,loading=true;
let tab=location.hash.slice(1);if(!TABS.some(t=>t[0]===tab))tab="today";
let lastTab="",popAt=null;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
function countUp(root){if(reduce||!window.requestAnimationFrame)return;root.querySelectorAll(".big,.score,.dial text:first-of-type").forEach(el=>{const txt=el.textContent,m=txt.match(/\d+(\.\d+)?/g);if(!m||txt.length>24)return;const t0=performance.now(),D=350;const step=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);let i=0;el.textContent=txt.replace(/\d+(\.\d+)?/g,n=>{const v=parseFloat(n)*e,dp=(n.split(".")[1]||"").length;return dp?v.toFixed(dp):String(Math.round(v))});if(k<1)requestAnimationFrame(step);else el.textContent=txt};requestAnimationFrame(step)})}
function burst(el,big){if(reduce||!el)return;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,cs=getComputedStyle(document.documentElement),cols=["--red","--blue","--sun1","--ok"].map(v=>cs.getPropertyValue(v).trim());const n=big?36:16;for(let i=0;i<n;i++){const d=document.createElement("i");d.className="burst";const a=Math.random()*Math.PI*2,sp=(big?90:50)+Math.random()*(big?120:60);d.style.cssText=`left:${cx}px;top:${cy}px;background:${cols[i%4]};--dx:${Math.cos(a)*sp}px;--dy:${Math.sin(a)*sp-30}px;--r:${Math.random()*540}deg`;document.body.appendChild(d);setTimeout(()=>d.remove(),1000)}}
const ui={todoSubj:"",evEdit:"",dayAt:today(),course:"",shelfSel:"",calMonth:today().slice(0,7),calSel:today(),foodDay:today(),gymEx:"",todoShowDone:false,todoEdit:"",colOpen:{}};
let db=null,me=null,names={},buddies={},written={},saveT=null,saving=false,again=false,last=null;
