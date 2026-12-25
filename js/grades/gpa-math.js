/* ---------- GPA: the math ----------
   S.gpa = {now:{y,s}   the semester the Grades tab is on: y = grade "9"-"12", s = "1" or "2",
            past:[{id,cid,name,lv,y,s,g,p}]   final grades: g = letter, p = percent if known, s "Y" = full year (counts double),
            base:{u,w,n}   GPA from a transcript and how many semester classes it covers,
            add:{Honors:.5,...}, pm:false when an A- is worth the same as an A, hide:{planId:1}}.
   This semester's grades aren't stored here, they're read from the Grades tab. */
const GP_LV=[...LEVELS,"Not counted"],GP_ADD={Honors:.5,AP:1,IB:1,"Dual enrollment":1},GP_BASE={A:4,B:3,C:2,D:1,F:0};
const GP_L=LETTERS.map(x=>x[1]),GP_SEM={"1":"Semester 1","2":"Semester 2",Y:"Full year"};
const gpR=()=>S.gpa||{},gpW=()=>(S.gpa=S.gpa||{}),gpPast=()=>gpR().past||[];
const gpNorm=n=>String(n||"").trim().toLowerCase().replace(/\s+/g," ");
const gpAdd=lv=>(gpR().add||{})[lv]??GP_ADD[lv]??0;
function gpPts(l){const b=GP_BASE[l[0]];if(gpR().pm===false||l==="A+"||l==="F")return b;return b+(l[1]==="+"?.3:l[1]==="-"?-.3:0)}
/* "a-" or "91.5" to {g,p}; null when it's neither */
function gpRead(v){const s=String(v??"").trim().toUpperCase().replace(/%$/,"").replace("−","-");if(GP_L.includes(s))return {g:s};
  return /^\d{1,3}(\.\d+)?$/.test(s)&&+s<=120?{g:letter(+s),p:+s}:null}
function gpNow(){const n=gpR().now;return n?{...n}:{y:(S.college||{}).year||"",s:+today().slice(5,7)>=7?"1":"2"}}
const gpNext=t=>t.s==="1"?{y:t.y,s:"2"}:{y:t.y&&+t.y<12?String(+t.y+1):t.y,s:"1"};
const gpTerm=t=>[yrName(t.y),GP_SEM[t.s]].filter(Boolean).join(" · ");
const gpSame=(x,t)=>x.y===t.y&&x.s===t.s;

/* A class's level: what you picked, else your course plan, else the name */
const gpPlan=n=>((S.college||{}).plan||[]).find(p=>gpNorm(p.name)===gpNorm(n));
function gpGuess(n){const p=gpPlan(n);if(p&&p.level)return p.level;
  return /\bap\b|advanced placement/i.test(n)?"AP":/\bib\b/i.test(n)?"IB":/dual|\bDE\b/i.test(n)?"Dual enrollment":/\bhon(?:ou?rs|s)?\b|^h\s|\sh$/i.test(n)?"Honors":"Regular"}
/* Classes this semester: the Grades tab, plus anything in this year's course plan that isn't there yet */
function gpRows(){const t=gpNow(),fin=gpPast().filter(x=>gpSame(x,t)),C=((S.grades||{}).courses||[]),hide=gpR().hide||{};
  const rows=C.filter(c=>!fin.some(x=>x.cid===c.id||gpNorm(x.name)===gpNorm(c.name))).map(c=>{const p=courseGrade(c,"actual");return {k:"c:"+c.id,name:c.name,lv:c.level||gpGuess(c.name),p,g:p==null?null:letter(p)}});
  ((S.college||{}).plan||[]).filter(p=>t.y&&p.year===t.y&&!hide[p.id]&&![...C,...fin].some(x=>gpNorm(x.name)===gpNorm(p.name))).forEach(p=>rows.push({k:"p:"+p.id,name:p.name,lv:p.level||"Regular",p:null,g:null}));
  return rows}
function gpSum(L,base){let u=0,w=0,n=0;if(base){n=+base.n;u=base.u*n;w=base.w*n}
  L.forEach(x=>{if(!x.g||x.lv==="Not counted")return;const k=x.s==="Y"?2:1,p=gpPts(x.g);n+=k;u+=k*p;w+=k*(p+(p>0?gpAdd(x.lv):0))});
  return n?{u:u/n,w:w/n,n}:null}
/* wi = {row key: letter}; those grades stand in for the real ones */
function gpAll(wi){const rows=gpRows().map(r=>wi&&wi[r.k]?{...r,g:wi[r.k]}:r),t=gpNow();
  return {all:gpSum([...gpPast(),...rows],gpR().base),term:gpSum([...gpPast().filter(x=>gpSame(x,t)),...rows])}}
/* Past semesters, newest first */
function gpTerms(){const T=[];gpPast().forEach(x=>{const t=T.find(k=>gpSame(x,k));t?t.L.push(x):T.push({y:x.y,s:x.s,L:[x]})});
  const o=t=>(+t.y||0)*10+(t.s==="Y"?3:+t.s);return T.sort((a,b)=>o(b)-o(a))}
const gpF=v=>v.toFixed(2);
/* Keep a class's grade as its final one for this semester. Call it inside change(). */
function gpKeep(c){const p=courseGrade(c,"actual"),t=gpNow();if(p==null)return false;const W=gpW();
  W.now=t;W.past=(W.past||[]).filter(x=>!(x.cid===c.id&&gpSame(x,t)));
  W.past.push({id:uid(),cid:c.id,name:c.name,lv:c.level||gpGuess(c.name),y:t.y,s:t.s,g:letter(p),p:+p.toFixed(1)});return true}
/* "Start a new semester" on one class. Once every graded class has moved on, so does the GPA card. */
function gpFreshOne(c){const kept=gpKeep(c);courseFresh(c);if(kept&&!gpRows().some(r=>r.k[0]==="c"&&r.g))gpW().now=gpNext(gpNow())}
