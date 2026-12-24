/* ---------- The year in one line: what's printed on the book's pages ---------- */
/* the moon as it looked on a night, 0 = new, 0.5 = full (counted from the new moon of January 6, 2000) */
const ybPhase=d=>{const days=(parseD(d).setHours(21)-Date.UTC(2000,0,6,18,14))/864e5/29.530588853;return days-Math.floor(days)};
function ybMoon(d){const p=ybPhase(d),wax=p<.5,q=wax?p:1-p,rx=(5*Math.abs(Math.cos(q*2*Math.PI))).toFixed(2);
  return `<svg class="yb-moon" viewBox="-6 -6 12 12" aria-hidden="true"><circle r="5.4"/><path d="M0-5A5 5 0 0 1 0 5A${rx} 5 0 0 ${q<.25?0:1} 0-5"${wax?"":' transform="scale(-1 1)"'}/></svg>`}

/* linen for the cover and paper for the pages: two small tiles, painted once */
function ybTextures(){if(ybTextures.done)return;ybTextures.done=true;const R=vxRand(77);
  const tile=(n,fn)=>{const c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d"),im=x.createImageData(n,n);
    for(let i=0;i<n*n;i++){const v=fn(i%n,i/n|0);im.data.set([v<0?0:255,v<0?0:255,v<0?0:255,Math.min(255,Math.abs(v))],i*4)}x.putImageData(im,0,0);return `url(${c.toDataURL()})`};
  const warp=[...Array(96)].map(()=>R()*16-8),weft=[...Array(96)].map(()=>R()*16-8);
  const st=document.documentElement.style;
  st.setProperty("--yb-linen",tile(192,(x,y)=>{const over=((x>>1)+(y>>1))%2;return (over?13:-22)+(over?warp[x>>1]:weft[y>>1])+R()*12-6}));
  st.setProperty("--yb-paper",tile(160,()=>-R()*R()*15))}
const ybCover=y=>{ybTextures();return `<span class="yb-cover"><span class="yb-frame"></span><span class="yb-foil yb-year">${y}</span><span class="yb-foil yb-name">one line a day</span></span>`};

const ybHead=(name,n)=>`<header class="yb-mo"><h3>${esc(name)}</h3><small>${ylPl(n)}</small></header>`;
const ybLine=l=>`<p class="yb-l"><span class="yb-d"><b>${+l.d.slice(8)}</b><small>${parseD(l.d).toLocaleDateString(undefined,{weekday:"short"})}</small></span><span class="yb-t">${esc(l.x)}</span>${ybMoon(l.d)}</p>`;
function ybChapters(y){const L=ylLines(y),out=[];L.forEach(l=>{const k=l.d<y+"-01-01"?"0":l.d.slice(5,7);
    if(!out.length||out[out.length-1].k!==k)out.push({k,name:k==="0"?"Before it began":parseD(l.d).toLocaleDateString(undefined,{month:"long"}),L:[]});out[out.length-1].L.push(l)});return out}
const ybOwner=()=>S.nick||authUser?.displayName||"";
function ybTitle(y,n){return `<div class="yb-title"><h3>${y}</h3><p>${esc(ybOwner())}</p>${n?`<small>The small moon beside each line is how it looked that night.</small>`:`<small>Nothing written yet. Your first line goes on the next page.</small>`}</div>`}
function ybEnd(y,L){if(!ylDone(y)){const left=daysUntil(y+"-12-31");return `<div class="yb-title"><p>Still being written</p><small>${left?left+(left===1?" day":" days")+" until this book is finished.":"One more line and this book is finished."}</small></div>`}
  const run=ylRun(L);return `<div class="yb-title"><h3>The end</h3><p>${ylPl(L.length)}</p>${run>1?`<small>Longest run: ${run} days in a row.</small>`:""}</div>`}

/* Flows the lines onto pages w by h. Everything is laid out once in a hidden page to learn each line's height.
   Gives {pages:[html], marks:[[chapter name, page it starts on]]}. */
function ybPages(y,w,h){const C=ybChapters(y),L=ylLines(y),box=document.createElement("div");box.className="yb-pg yb-measure";box.style.width=w+"px";
  box.innerHTML=C.map(c=>ybHead(c.name,c.L.length)+c.L.map(ybLine).join("")).join("");document.body.appendChild(box);
  const H=[...box.children].map(el=>el.offsetHeight);box.remove();
  const room=h-84,pages=[ybTitle(y,L.length)],marks=[];let i=0;
  C.forEach(c=>{let cur=ybHead(c.name,c.L.length),used=H[i++];marks.push([c.name,pages.length]);
    c.L.forEach(l=>{const k=H[i++];if(used+k>room){pages.push(cur);cur="";used=0}cur+=ybLine(l);used+=k});pages.push(cur)});
  if(L.length)pages.push(ybEnd(y,L));
  return {pages,marks}}
