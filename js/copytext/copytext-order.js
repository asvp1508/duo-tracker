/* ---------- copy text: from scattered lines to text in reading order ----------
   A line is {q: four corners, words:[{t,a,b}], sure}. ctOrder gives back paragraphs-to-be: blocks of rows of lines. */
const ctMid=L=>L.length?L.slice().sort((a,b)=>a-b)[L.length>>1]:0;
/* straightens the page first: each line gets a flat box (x0,x1,y0,y1) in the page's own direction */
function ctFlat(L){const an=ctMid(L.filter(l=>l.q[1][0]!==l.q[0][0]).map(l=>Math.atan2(l.q[1][1]-l.q[0][1],l.q[1][0]-l.q[0][0]))),c=Math.cos(an),s=Math.sin(an);
  return L.map(l=>{const X=l.q.map(p=>p[0]*c+p[1]*s),Y=l.q.map(p=>p[1]*c-p[0]*s),y0=(Y[0]+Y[1])/2,y1=(Y[2]+Y[3])/2;
    return {l,x0:Math.min(X[0],X[3]),x1:Math.max(X[1],X[2]),y0,y1,h:y1-y0}})}
/* the empty strips between boxes, along one direction */
function ctGaps(B,a,b){const S=B.slice().sort((p,q)=>p[a]-q[a]),G=[];let end=S[0][b];for(const p of S.slice(1)){if(p[a]>end)G.push({at:(p[a]+end)/2,size:p[a]-end});end=Math.max(end,p[b])}return G}
function ctRows(B){const S=B.slice().sort((a,b)=>a.y0+a.y1-b.y0-b.y1),R=[];
  for(const b of S){const m=(b.y0+b.y1)/2,r=R.find(r=>{const z=r[r.length-1];return m>z.y0+z.h*.2&&m<z.y1-z.h*.2&&!r.some(o=>Math.min(o.x1,b.x1)-Math.max(o.x0,b.x0)>b.h)});r?r.push(b):R.push([b])}
  R.forEach(r=>r.sort((a,b)=>a.x0-b.x0));return R}
/* Two columns only count as columns when both sides hold real lines of text. Short bits side by side (a table, a worksheet's
   answers) are read across instead. */
function ctColumns(B,h){for(const g of ctGaps(B,"x0","x1").sort((a,b)=>b.size-a.size)){if(g.size<h*.7)break;const L=B.filter(b=>b.x1<=g.at),R=B.filter(b=>b.x0>=g.at);
    const real=S=>S.length>2&&ctMid(S.map(b=>(b.x1-b.x0)/b.h))>6;if(real(L)&&real(R))return [L,R]}return null}
function ctBlocks(B){if(!B.length)return [];const h=ctMid(B.map(b=>b.h)),c=B.length>5&&ctColumns(B,h);if(c)return [...ctBlocks(c[0]),...ctBlocks(c[1])];
  const g=ctGaps(B,"y0","y1").sort((a,b)=>b.size-a.size)[0],split=g&&(g.size>h*.75||g.size>h*.15&&B.length>6&&[0,1].some(s=>ctColumns(B.filter(b=>(b.y0>g.at)===!!s),h)));
  if(split)return [...ctBlocks(B.filter(b=>b.y1<=g.at)),...ctBlocks(B.filter(b=>b.y0>=g.at))];
  return [ctRows(B)]}
const ctOrder=L=>ctBlocks(ctFlat(L.filter(l=>l.words&&l.words.length)));
/* Does a row carry on from the one before? In a paragraph it only starts there because its first word didn't fit above. */
const CT_BULLET=/^([•·‣▪■□●○★✓✔→*–—-]|\(?\w{1,2}[.)])(\s|$)/;
function ctJoins(a,b,left,right){const z=a[a.length-1],f=b[0],h=Math.max(z.h,f.h),say=x=>x.l.words.map(w=>w.t).join(" "),w=f.l.words[0];
  if(a.length>1||b.length>1||Math.abs(z.h-f.h)>h*.35||right-left<h*9||f.x0>left+h*2.5||CT_BULLET.test(say(f)))return false;
  if(CT_BULLET.test(say(z))&&/^[A-Z]/.test(w.t))return false; /* the next thing in a list */
  return z.x1+(w.b-w.a)*(f.x1-f.x0)+h*(/^[a-zà-ÿ]/.test(w.t)&&!/[.!?:]$/.test(say(z))?3.5:.6)>right} /* mid-sentence, the edge may be more ragged */
/* Everything as one list of words, each with the gap that goes before it: "", " ", "\n" or "\n\n" */
function ctWords(L){const out=[];ctOrder(L).forEach((R,bi)=>{
  /* the edges of the text right around a row, since a tilted page gets wider further down */
  const near=(i,f)=>R.slice(Math.max(0,i-2),i+3).map(f),left=i=>Math.min(...near(i,r=>r[0].x0)),right=i=>Math.max(...near(i,r=>r[r.length-1].x1));
  R.forEach((r,ri)=>r.forEach((b,ci)=>b.l.words.forEach((w,wi)=>{let gap=" ";
    if(!wi&&!ci)gap=ri?ctJoins(R[ri-1],r,left(ri-1),right(ri-1))?" ":"\n":bi?"\n\n":"";
    else if(!wi&&b.x0-r[ci-1].x1>b.h*2)gap="\t";
    /* a word cut in two by the end of a line */
    const p=out[out.length-1];let cut=false;if(!wi&&!ci&&gap===" "&&/[a-zà-ÿ]-$/i.test(p.t)&&/^[a-zà-ÿ]/.test(w.t)){gap="";cut=true}
    if(cut)p.cut=true;out.push({t:!wi&&!ci&&w.t==="·"?"•":w.t,gap,l:b.l,a:w.a,b:w.b})})))});return out}
/* words i to j as text */
function ctText(W,i=0,j=W.length-1){let s="";for(let k=i;k<=j;k++){const w=W[k];s+=(k>i?w.gap:"")+(w.cut&&k<j?w.t.slice(0,-1):w.t)}return s}
