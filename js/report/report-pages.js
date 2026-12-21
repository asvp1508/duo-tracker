/* ---------- PDF report: laying out the pages ----------
   Goes down the page block by block and starts a new page when the next block doesn't fit. */
const RPC={ink:"#14212b",mute:"#5c6f7d",line:"#d9e2e8",head:"#0b2f4a",accent:"#0f766e",band:"#eaf3f6"};
const RPM=44,RPW=PDF_PW-RPM*2,RP_END=PDF_PH-54;
function rpFlow(P){
  const f={y:RPM,next(){P.page();f.y=RPM},need(h){if(f.y+h>RP_END){f.next();return true}return false},
    lines(s,o={}){const sz=o.sz||10,lh=sz*1.4;pdfWrap(s,o.w||RPW,sz,o.b).forEach(l=>{f.need(lh);P.text(l,o.x||RPM,f.y+sz,o);f.y+=lh})},
    /* cells wrap; the headings repeat on every page the table runs onto */
    table(cols,rows){const tot=cols.reduce((a,c)=>a+c[1],0),sz=9,lh=12.5,gap=8;let x=RPM;const C=cols.map(c=>{const w=c[1]/tot*RPW,o={n:c[0],x,w,al:c[2]};x+=w;return o});
      const cell=(s,c,y,o)=>P.text(s,c.al?c.x+c.w:c.x,y,{...o,al:c.al});
      const head=()=>{C.forEach(c=>cell(c.n,c,f.y+9,{sz:8,b:true,col:RPC.mute}));f.y+=14;P.rect(RPM,f.y,RPW,.8,RPC.line);f.y+=3};
      f.need(17+lh*2);head();
      rows.forEach(r=>{const L=r.map((v,i)=>pdfWrap(v,C[i].w-(C[i].al?0:gap),sz)),n=Math.max(...L.map(l=>l.length));
        for(let i=0;i<n;i++){if(f.need(lh+(i?0:Math.min(n-1,3)*lh)))head();L.forEach((l,k)=>{if(l[i])cell(l[i],C[k],f.y+9.5,{sz})});f.y+=lh}
        P.rect(RPM,f.y+1,RPW,.4,RPC.line);f.y+=3});
      f.y+=5}};
  f.next();return f}
function rpSection(P,f,name,x){const w=pdfWidth(name,11,true)+10,L=x.sum?pdfWrap(x.sum,RPW-w,9.5):[];
  f.need(18+Math.max(1,L.length)*13+(x.rows||(x.text||[]).length?30:0));
  P.text(name,RPM,f.y+11,{sz:11,b:true,col:RPC.accent});L.forEach((l,i)=>P.text(l,RPM+w,f.y+11+i*13,{sz:9.5,col:RPC.ink}));f.y+=Math.max(1,L.length)*13+6;
  if(x.rows)f.table(x.cols,x.rows);(x.text||[]).forEach(([l,t])=>{if(l)f.lines(l,{sz:8,b:true,col:RPC.mute});f.lines(t,{sz:9.5});f.y+=4});f.y+=6}
function rpCover(P,f,o,all,days){const long=d=>parseD(d).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}),none=all.length-days.length;
  P.rect(0,0,PDF_PW,6,RPC.accent);f.y=RPM+4;f.lines("Daily log report",{sz:24,b:true,col:RPC.head});
  f.lines(rpList([o.name,o.from===o.to?long(o.from):long(o.from)+" to "+long(o.to)]),{sz:12});f.y+=2;
  f.lines("In this report: "+o.on.map(k=>RP_SEC[k].n).join(", ")+".",{sz:9.5,col:RPC.mute});
  if(all.length>1)f.lines(`${rpPl(days.length,"day")} with logs out of ${all.length}.`+(none&&o.skip?` The other ${none===1?"day is":none+" days are"} left out.`:""),{sz:9.5,col:RPC.mute});
  f.y+=12;const T=rpTiles(days,o.on),gap=10,w=(RPW-gap*3)/4,h=58;
  for(let i=0;i<T.length;i+=4){f.need(h+gap);T.slice(i,i+4).forEach(([l,v,s],k)=>{const x=RPM+k*(w+gap),c={bg:RPC.band};P.rect(x,f.y,w,h,RPC.band);P.text(l,x+10,f.y+16,{...c,sz:8.5,b:true,col:RPC.mute});P.text(v,x+10,f.y+36,{...c,sz:17,b:true,col:RPC.head});P.text(s,x+10,f.y+50,{...c,sz:8,col:RPC.mute})});f.y+=h+gap}
  f.y+=8}
function rpDayBlock(P,f,x){const h=24;
  f.need(h+70);P.rect(RPM,f.y,RPW,h,RPC.head);P.text(parseD(x.d).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"}),RPM+10,f.y+16,{sz:12,b:true,col:"#ffffff"});f.y+=h+10;
  if(!x.s.length){f.lines("Nothing logged.",{col:RPC.mute});f.y+=8}
  x.s.forEach(([k,v])=>rpSection(P,f,RP_SEC[k].n,v));f.y+=8}
/* o: {from, to, on: [section keys], skip: leave out empty days, name}. Gives {blob, pages}. */
function rpBuild(o){const P=pdfNew(),f=rpFlow(P),all=rpDays(o.from,o.to,o.on),days=all.filter(x=>x.s.length);
  rpCover(P,f,o,all,days);
  const G=days.length>1&&rpGlance(o.skip?days:all,o.on);if(G){f.need(80);f.lines("Every day at a glance",{sz:13,b:true,col:RPC.head});f.y+=4;f.table(G.cols,G.rows);f.next()}
  if(!days.length)f.lines("Nothing was logged in these sections on these days.",{sz:11});
  else (o.skip?days:all).forEach(x=>rpDayBlock(P,f,x));
  const n=P.pages.length,foot=rpList(["Duo Tracker",o.name,o.from===o.to?o.from:o.from+" to "+o.to]);
  for(let i=0;i<n;i++){P.go(i);P.text(foot,RPM,PDF_PH-28,{sz:8,col:RPC.mute});P.text(`Page ${i+1} of ${n}`,PDF_PW-RPM,PDF_PH-28,{sz:8,col:RPC.mute,al:"r"})}
  return {blob:P.blob("Daily log report "+o.from+" to "+o.to),pages:n}}
