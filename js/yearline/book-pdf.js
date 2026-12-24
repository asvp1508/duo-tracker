/* ---------- The year in one line: the book as a PDF to keep or print ---------- */
function ybPdf(y){const P=pdfNew(),mid=PDF_PW/2,X=78,TX=140,TW=PDF_PW-X-TX,END=PDF_PH-80,navy="#16233f",gold="#d9b56a",ink="#2b2118",soft="#85735c",L=ylLines(y),who=ybOwner();
  P.page();P.rect(0,0,PDF_PW,PDF_PH,navy);
  const frame=(m,t)=>{const w=PDF_PW-m*2,h=PDF_PH-m*2;P.rect(m,m,w,t,gold);P.rect(m,m+h-t,w,t,gold);P.rect(m,m,t,h,gold);P.rect(m+w-t,m,t,h,gold)};frame(36,1.4);frame(43,.5);
  const on={al:"c",col:gold,bg:navy};P.text(String(y),mid,330,{...on,sz:92,b:true});P.text("one line a day",mid,372,{...on,sz:18});if(who)P.text(who,mid,PDF_PH-90,{...on,sz:13});
  const foot=[];let at=0,name="";
  const page=()=>{P.page();at=84;foot.push(name)};
  ybChapters(y).forEach(c=>{name=c.name;page();P.text(c.name,X,at+22,{sz:28,b:true,col:ink});P.text(ylPl(c.L.length),PDF_PW-X,at+22,{sz:10,col:soft,al:"r"});P.rect(X,at+36,PDF_PW-X*2,.6,gold);at+=62;
    c.L.forEach(l=>{const T=pdfWrap(l.x,TW,12),h=T.length*17+13;if(at+h>END)page();const d=parseD(l.d);
      P.text(String(d.getDate()),X,at+12,{sz:14,b:true,col:ink});P.text(d.toLocaleDateString("en-US",{weekday:"short"}),X+22,at+12,{sz:9,col:soft});
      T.forEach((s,i)=>P.text(s,TX,at+12+i*17,{sz:12,col:ink}));at+=h})});
  foot.forEach((n,i)=>{P.go(i+1);P.text(n+" "+(n==="Before it began"?"":y),X,PDF_PH-44,{sz:8.5,col:soft});P.text(String(i+1),PDF_PW-X,PDF_PH-44,{sz:8.5,col:soft,al:"r"})});
  return {blob:P.blob(`${y}, one line a day`),pages:P.pages.length}}
/* builds the file, then swaps the button for Download (laptop) or Save or share (phone) */
function ybPdfSave(box,y){if(!ylLines(y).length)return toast("Write your first line, then you can save the book");const b=box.querySelector("button");b.disabled=true;b.textContent="Making it…";
  setTimeout(()=>{try{rpDone(box,ybPdf(y),{file:`my-${y}-in-one-line.pdf`})}catch(e){b.disabled=false;b.textContent="Save as PDF";toast("Couldn't make the PDF. Try again.");console.warn("year book",e)}},30)}
