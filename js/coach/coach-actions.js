/* Coach replies: split off the actions block, render light markdown, and the actions themselves (label for the card, add on tap). */
function coSplit(txt){const re=/```actions\s*([\s\S]*?)```/i,m=re.exec(txt);let acts=null;if(m){try{const a=JSON.parse(m[1].trim());if(Array.isArray(a))acts=a.filter(x=>x&&typeof x==="object"&&CO_DO[x.type]).slice(0,40)}catch(e){}}
  return {t:txt.replace(re,"").replace(/```actions[\s\S]*$/i,"").trim(),acts:acts&&acts.length?acts:null}}
function coMd(s){const inl=x=>esc(x).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g,"$1<i>$2</i>").replace(/`([^`]+)`/g,"<code>$1</code>");
  const out=[];let list=null;
  String(s).split("\n").forEach(l=>{const b=/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(l),h=/^\s*#{1,4}\s+(.*)$/.exec(l);
    if(b){const ol=/^\s*\d/.test(l);if(!list||list.ol!==ol){if(list)out.push(list.ol?"</ol>":"</ul>");list={ol};out.push(ol?"<ol>":"<ul>")}out.push("<li>"+inl(b[1])+"</li>");return}
    if(list){out.push(list.ol?"</ol>":"</ul>");list=null}
    if(h)out.push("<p><b>"+inl(h[1])+"</b></p>");else if(l.trim())out.push("<p>"+inl(l)+"</p>")});
  if(list)out.push(list.ol?"</ol>":"</ul>");return out.join("")}
const coSid=n=>{const k=String(n||"").trim().toLowerCase();if(!k)return "";const s=S.subjects.find(x=>x.name.toLowerCase()===k)||S.subjects.find(x=>x.name.toLowerCase().includes(k)||k.includes(x.name.toLowerCase()));return s?s.id:""};
const coD=d=>/^\d{4}-\d\d-\d\d$/.test(String(d||""))?d:today();
const coHM=x=>/^\d{1,2}:\d\d$/.test(String(x||""))?String(x).padStart(5,"0"):"";
const coNum=(x,lo,hi)=>{const n=+x;return isFinite(n)?Math.min(hi,Math.max(lo,n)):0};
/* each returns a one-line label for the card, and adds the item when run(true) */
const CO_DO={
  todo:(a,go)=>{const txt=String(a.text||"").trim().slice(0,200);if(!txt)return null;if(go)S.todos.push({id:uid(),text:txt,due:/^\d{4}-\d\d-\d\d$/.test(a.due||"")?a.due:"",subjectId:coSid(a.subject),pri:!!a.important,done:false,doneOn:"",at:Date.now(),ev:""});return "To-do: "+txt+(a.due?" · due "+niceDate(a.due):"")},
  event:(a,go)=>{const ti=String(a.title||"").trim().slice(0,120);if(!ti||!/^\d{4}-\d\d-\d\d$/.test(a.date||""))return null;const ty=["test","assignment","other"].includes(a.kind)?a.kind:"other";if(go)S.events.push({id:uid(),title:ti,date:a.date,time:coHM(a.time),type:ty,w:"",subjectId:coSid(a.subject),remind:1,done:false});return "Calendar: "+ti+" · "+niceDate(a.date)+(coHM(a.time)?" "+coHM(a.time):"")},
  sleep:(a,go)=>{const b=coHM(a.bed),w=coHM(a.wake);if(!b||!w)return null;const d=coD(a.date),q=Math.round(coNum(a.quality||3,1,5));if(go){snClear(d);S.sleep=S.sleep.filter(e=>e.date!==d);S.sleep.push({id:uid(),date:d,bed:b,wake:w,q})}return "Sleep: "+b+" to "+w+" · morning of "+niceDate(d)},
  food:(a,go)=>{const n=String(a.name||"").trim().slice(0,80);if(!n)return null;const k=Math.round(coNum(a.kcal,0,5000)),p=Math.round(coNum(a.protein,0,400)),d=coD(a.date);if(go)S.food.push({id:uid(),date:d,name:n,kcal:k,p,c:0,f:0,at:Date.now()});return "Food: "+n+" · "+k+" kcal, "+p+"g protein"+(d!==today()?" · "+niceDate(d):"")},
  water:(a,go)=>{const c=Math.round(coNum(a.cups,1,30)),d=coD(a.date);if(!c)return null;if(go){S.water=S.water||{};S.water[d]=(S.water[d]||0)+c}return "Water: +"+c+" cup"+(c>1?"s":"")+(d!==today()?" · "+niceDate(d):"")},
  workout:(a,go)=>{const k=MOVES[a.kind]?a.kind:"cardio",mn=Math.round(coNum(a.min,1,600));if(!mn)return null;const m={id:uid(),date:coD(a.date),kind:k,type:String(a.what||"").slice(0,40),min:mn};if(+a.miles>0)m.dist=+(+a.miles).toFixed(2);if(go)S.moves=movesOf(S).concat(m);return MOVES[k].l+": "+(m.type?m.type+" ":"")+mn+" min"+(m.dist?" · "+m.dist+" mi":"")},
  set:(a,go)=>{const ex=String(a.exercise||"").trim().slice(0,60);if(!ex)return null;const n=Math.round(coNum(a.sets||1,1,10)),w=coNum(a.weight,0,2000),r=Math.round(coNum(a.reps,0,500)),d=coD(a.date);if(go)for(let i=0;i<n;i++){const x={id:uid(),date:d,ex,w,r,u:S.unit},pt=partOf(x);if(pt)x.part=pt;S.sets.push(x)}return "Gym: "+ex+" "+n+"×"+r+(w?" @ "+w+" "+S.unit:"")},
  study:(a,go)=>{const mn=Math.round(coNum(a.min,1,720));if(!mn)return null;const d=coD(a.date),sid=coSid(a.subject);if(go){const st=parseD(d);st.setHours(12);S.time.push({id:uid(),cat:"Study",subjectId:sid,start:st.getTime(),end:st.getTime()+mn*6e4})}return "Study: "+((subj(sid)||{}).name||"no subject")+" "+mn+" min"+(d!==today()?" · "+niceDate(d):"")},
  cards:(a,go)=>{const L=(Array.isArray(a.cards)?a.cards:[]).filter(c=>Array.isArray(c)&&String(c[0]||"").trim()&&String(c[1]||"").trim()).slice(0,40);if(!L.length)return null;const sid=coSid(a.subject);if(go)S.cards=[...(S.cards||[]),...L.map(([q,an])=>({id:uid(),sid,q:String(q).trim().slice(0,300),a:String(an).trim().slice(0,500),box:0,due:today(),n:0,at:Date.now()}))].slice(-2000);return L.length+" flashcard"+(L.length>1?"s":"")+((subj(sid)||{}).name?" · "+subj(sid).name:"")},
  money:(a,go)=>{const amt=Math.round(coNum(a.amount,0,1e6)*100)/100;if(!(amt>0))return null;const cat=MCATS.some(c=>c[0]===a.cat)?a.cat:"other",d=coD(a.date);if(go)S.money=[...(S.money||[]),{id:uid(),date:d<=today()?d:today(),amt,in:!!a.in,cat,note:String(a.note||"").trim().slice(0,60)}].slice(-3000);return (a.in?"Money in: +$":"Spent: $")+amt+(a.note?" · "+String(a.note).slice(0,40):"")}};
const coLabel=a=>{try{return CO_DO[a.type](a,false)}catch(e){return null}};
