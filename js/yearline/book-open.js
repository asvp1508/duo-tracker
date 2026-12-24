/* ---------- The year in one line: the open book ----------
   Laptops see two pages side by side, phones one. Sides are numbered like a real book: the cover, what's behind it, then the
   pages. YB.k is where it's open: on a laptop sides 2k-1 (left) and 2k (right), on a phone side k. */
let YB=null;
const YB_W=420;
async function ybOpen(y,at=0){y=+y;ybClose();lsSet(".ybSeen",ylDone(y)?Math.max(y,lsGet(".ybSeen",0)):lsGet(".ybSeen",0));
  const el=document.createElement("div");el.id="yearbook";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",`Your ${y} book`);
  el.innerHTML=`<div class="yb-stage"><div class="yb-book"></div></div><div class="yb-bar"><button data-yb="-1" aria-label="Page back">‹</button><select aria-label="Go to"></select><button data-yb="1" aria-label="Next page">›</button><span class="yb-pdf"><button data-ybpdf>Save as PDF</button></span></div><button class="yb-x" data-ybx aria-label="Close the book">✕</button>`;
  document.body.appendChild(el);const app=document.querySelector(".app");app.inert=true;document.body.style.overflow="hidden";
  const my=YB={y,k:at,el,book:el.querySelector(".yb-book"),done:null};el.querySelector("[data-ybx]").focus({preventScroll:true});
  el.addEventListener("click",ybClick);ybSwipe(el.querySelector(".yb-stage"));
  try{await Promise.race([Promise.all(["400 17px","italic 400 17px"].map(f=>document.fonts.load(f+" 'EB Garamond'"))),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  if(YB===my)ybLayout()}
function ybClose(){if(!YB)return;YB.el.remove();YB=null;document.querySelector(".app").inert=false;document.body.style.overflow="";if(rpUrl){URL.revokeObjectURL(rpUrl);rpUrl=""}
  const b=document.querySelector('#main [data-act="ybOpen"]');if(b)b.focus({preventScroll:true})}

function ybLayout(){const one=innerWidth<760,s=one?Math.min(1,(innerWidth-26)/YB_W):Math.min(1.3,(innerWidth-70)/(YB_W*2),(innerHeight-120)/600),h=one?Math.round(Math.max(480,Math.min(720,(innerHeight-205)/s))):600;
  const {pages,marks}=ybPages(YB.y,YB_W,h),pg=p=>`<div class="yb-pg">${p}</div>`,lining=`<div class="yb-pg yb-lining"></div>`,cover=ybCover(YB.y);
  const body=pages.map((p,i)=>pg(p+(i&&i<pages.length-1?`<footer>${i}</footer>`:"")));
  if(!one&&body.length%2)body.push(pg(""));
  YB.one=one;YB.sides=one?[cover,...body]:[cover,lining,...body,lining];YB.max=one?body.length:YB.sides.length/2-.5|0;
  const first=one?1:2,spot=i=>one?i:Math.ceil(i/2);YB.marks=[["Cover",0],...marks.map(([n,i])=>[n,spot(first+i)])];
  YB.k=Math.min(YB.k,YB.max);YB.el.classList.toggle("one",one);
  YB.book.style.cssText=`--w:${YB_W}px;--h:${h}px;--s:${s}`;ybStill()}

const ybAt=i=>YB.sides[i]||"",ybHalf=(side,html,n)=>html?`<div class="yb-half ${side}" style="--n:${Math.min(9,Math.ceil(n/4))}px">${html}</div>`:"";
function ybHalves(l,r){const n=YB.sides.length;return YB.one?ybHalf("r",ybAt(r),n-r):ybHalf("l",ybAt(2*l-1),l*2)+ybHalf("r",ybAt(2*r),n-r*2)}
/* the book lying open at YB.k */
function ybStill(){const {book,k,el}=YB;book.innerHTML=ybHalves(k,k);book.classList.toggle("shut",k===0);
  el.querySelector('[data-yb="-1"]').disabled=k===0;el.querySelector('[data-yb="1"]').disabled=k>=YB.max;
  const here=YB.marks.filter(m=>m[1]<=k).pop();el.querySelector("select").innerHTML=YB.marks.map((m,i)=>`<option value="${i}"${m===here?" selected":""}>${esc(m[0])}</option>`).join("")}
/* turns one leaf from where the book is open to page k (however far that is) */
function ybGo(k){if(!YB||!YB.sides)return;if(YB.done)YB.done();k=Math.max(0,Math.min(YB.max,k));const was=YB.k,fwd=k>was,{one,book}=YB;if(k===was)return;
  YB.k=k;if(reduce)return ybStill();
  const blank=`<div class="yb-pg"></div>`,lo=Math.min(k,was),hi=Math.max(k,was),front=ybAt(one?lo:2*lo),back=one?blank:ybAt(2*hi-1);
  book.innerHTML=ybHalves(lo,hi)+`<div class="yb-leaf"><div class="yb-face">${front}</div><div class="yb-face back">${back}</div></div>`;book.classList.toggle("shut",k===0);
  const leaf=book.querySelector(".yb-leaf"),turn=[{transform:"rotateY(0deg)"},{transform:"rotateY(-180deg)"}],an=leaf.animate(fwd?turn:turn.reverse(),{duration:lo===0?1100:750,easing:"cubic-bezier(.45,.05,.3,1)",fill:"both"}),my=YB;
  YB.done=()=>{my.done=null;an.onfinish=null;an.cancel();if(YB===my)ybStill()};an.onfinish=()=>my.done&&my.done()}

function ybClick(e){const q=s=>e.target.closest(s);if(q("[data-ybx]"))return ybClose();const b=q("[data-yb]");if(b)return ybGo(YB.k+ +b.dataset.yb);
  const p=q("[data-ybpdf]");if(p)return ybPdfSave(p.parentElement,YB.y);
  if(q(".yb-book")&&!YB.swiped){const r=YB.book.getBoundingClientRect();ybGo(YB.k+(YB.k&&e.clientX<r.left+r.width*(YB.one?.3:.5)?-1:1))}}
function ybSwipe(st){let x0=null;st.addEventListener("pointerdown",e=>{x0=e.clientX;YB.swiped=false});
  st.addEventListener("pointerup",e=>{const dx=x0==null?0:e.clientX-x0;x0=null;if(Math.abs(dx)>40){YB.swiped=true;ybGo(YB.k+(dx<0?1:-1))}})}
document.addEventListener("change",e=>{if(YB&&e.target.closest(".yb-bar select"))ybGo(YB.marks[+e.target.value][1])});
document.addEventListener("keydown",e=>{if(!YB)return;if(e.key==="Escape")return ybClose();if(e.target.tagName==="SELECT")return;if(e.key==="ArrowRight")ybGo(YB.k+1);if(e.key==="ArrowLeft")ybGo(YB.k-1)});
{let t=0,w=innerWidth;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(()=>{if(!YB||!YB.sides||YB.one&&innerWidth===w)return;w=innerWidth;if(YB.done)YB.done();const one=YB.one;if(one!==innerWidth<760)YB.k=0;ybLayout()},200)})}
