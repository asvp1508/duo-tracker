/* ---------- PDF file writer ----------
   A small writer for the reports: text, filled boxes and lines on US Letter pages. Positions are in points from the top left.
   const P=pdfNew(); P.page(); (P.page(true) lies on its side) P.text("Hi",40,60,{sz:12,b:true}); const blob=P.blob("Title"); */
const PDF_PW=612,PDF_PH=792;
function pdfNew(){
  const pages=[],pics=[],seen={},n=v=>String(+v.toFixed(2));
  const rgb=h=>[1,3,5].map(i=>n(parseInt(h.slice(i,i+2),16)/255)).join(" ");
  let cur=null;
  const P={pages,
    page(side){cur={ops:[],pics:new Set(),w:side?PDF_PH:PDF_PW,h:side?PDF_PW:PDF_PH};pages.push(cur);return pages.length},
    go(i){cur=pages[i]},
    rect(x,y,w,h,col){cur.ops.push(`${rgb(col)} rg ${n(x)} ${n(PDF_PH-y-h)} ${n(w)} ${n(h)} re f`)},
    /* y is the baseline. o: sz, b (bold), col, al ("r" puts x at the right edge, "c" at the middle), bg (what's behind, for picture text) */
    text(s,x,y,o={}){s=pdfClean(s);if(!s.trim())return;const sz=o.sz||10,col=o.col||"#14212b",w=o.al?pdfWidth(s,sz,o.b):0;if(o.al)x-=o.al==="c"?w/2:w;
      const by=pdfBytes(s);
      if(by){const t=by.map(c=>c===40||c===41||c===92?"\\"+String.fromCharCode(c):String.fromCharCode(c)).join("");cur.ops.push(`BT ${rgb(col)} rg /${o.b?"F2":"F1"} ${n(sz)} Tf ${n(x)} ${n(PDF_PH-y)} Td (${t}) Tj ET`);return}
      const bg=o.bg||"#ffffff",key=[s,sz,!!o.b,col,bg].join("|");if(seen[key]==null){seen[key]=pics.length;pics.push(pdfPic(s,sz,o.b,col,bg))}
      const i=seen[key],p=pics[i];cur.pics.add(i);cur.ops.push(`q ${n(p.w)} 0 0 ${n(p.h)} ${n(x)} ${n(PDF_PH-y+p.base-p.h)} cm /I${i} Do Q`)},
    /* one JPEG as big as the page allows, in the middle. bin: its bytes as a string */
    photo(bin,pw,ph){const k=Math.min(cur.w/pw,cur.h/ph),w=pw*k,h=ph*k;cur.pics.add(pics.length);cur.ops.push(`q ${n(w)} 0 0 ${n(h)} ${n((cur.w-w)/2)} ${n((cur.h-h)/2)} cm /I${pics.length} Do Q`);pics.push({pw,ph,bin})},
    blob(title){
      const objs=[],add=s=>{objs.push(s);return objs.length};
      const hex="FEFF"+[...Array(title.length)].map((_,i)=>title.charCodeAt(i).toString(16).padStart(4,"0")).join("").toUpperCase();
      const cat=add(""),tree=add(""),font=b=>add(`<</Type/Font/Subtype/Type1/BaseFont/Helvetica${b}/Encoding/WinAnsiEncoding>>`),f1=font(""),f2=font("-Bold");
      const info=add(`<</Title<${hex}>/Creator(Duo Tracker)>>`);
      const im=pics.map(p=>add(`<</Type/XObject/Subtype/Image/Width ${p.pw}/Height ${p.ph}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.bin.length}>>\nstream\n${p.bin}\nendstream`));
      const kids=pages.map(p=>{const s=p.ops.join("\n"),c=add(`<</Length ${s.length}>>\nstream\n${s}\nendstream`);
        return add(`<</Type/Page/Parent ${tree} 0 R/MediaBox[0 0 ${p.w} ${p.h}]/Contents ${c} 0 R/Resources<</Font<</F1 ${f1} 0 R/F2 ${f2} 0 R>>/XObject<<${[...p.pics].map(i=>`/I${i} ${im[i]} 0 R`).join("")}>>>>>>`)});
      objs[cat-1]=`<</Type/Catalog/Pages ${tree} 0 R>>`;objs[tree-1]=`<</Type/Pages/Count ${kids.length}/Kids[${kids.map(k=>k+" 0 R").join(" ")}]>>`;
      const parts=["%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"],at=[];let len=parts[0].length;
      objs.forEach((o,i)=>{at.push(len);const s=`${i+1} 0 obj\n${o}\nendobj\n`;parts.push(s);len+=s.length});
      parts.push(`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${at.map(a=>String(a).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<</Size ${objs.length+1}/Root ${cat} 0 R/Info ${info} 0 R>>\nstartxref\n${len}\n%%EOF`);
      const bin=parts.join(""),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      return new Blob([u],{type:"application/pdf"})}};
  return P}
