/* ---------- PDF text: Helvetica widths and encoding ----------
   Every PDF reader has Helvetica built in, so nothing has to be embedded. PDF_W holds the exact letter widths
   (thousandths of the font size) for the 224 characters from 32 to 255 in Windows-1252, the encoding the reports use.
   Text outside that set (emoji, Telugu, Hindi…) is drawn on a canvas and placed as a picture instead: see pdfPic. */
const PDF_W={r:"278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500".split(",").map(Number),
  b:"278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556".split(",").map(Number)};
/* the characters Windows-1252 keeps at 128 to 159 (a space marks an unused slot) */
const PDF_HI="\u20ac \u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152 \u017d  \u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153 \u017e\u0178";
const pdfClean=s=>String(s??"").normalize("NFC").replace(/[\u00a0\u2000-\u200a\u202f\t\r\n]+/g," ").replace(/\u2212/g,"-");
/* text as Windows-1252 byte values, or null when a character isn't in the set */
function pdfBytes(s){const out=[];for(const ch of s){const c=ch.codePointAt(0);if((c>=32&&c<127)||(c>=160&&c<256)){out.push(c);continue}const i=ch===" "?-1:PDF_HI.indexOf(ch);if(i<0)return null;out.push(128+i)}return out}
const pdfFont=(sz,b)=>(b?"700 ":"400 ")+sz+"px Manrope, system-ui, sans-serif";
let pdfCtx=null;
/* width in points of one line of text */
function pdfWidth(s,sz,b){s=pdfClean(s);const y=pdfBytes(s);if(y){const W=PDF_W[b?"b":"r"];return y.reduce((a,c)=>a+W[c-32],0)*sz/1000}
  pdfCtx=pdfCtx||document.createElement("canvas").getContext("2d");pdfCtx.font=pdfFont(sz,b);return pdfCtx.measureText(s).width}
/* splits text into lines no wider than max; a word longer than a line is cut to fit */
function pdfWrap(s,max,sz,b){const lines=[];String(s??"").split(/\n+/).forEach(par=>{let cur="";
    pdfClean(par).trim().split(/ +/).forEach(w=>{const t=cur?cur+" "+w:w;if(pdfWidth(t,sz,b)<=max){cur=t;return}if(cur)lines.push(cur);cur="";
      for(const ch of w){if(cur&&pdfWidth(cur+ch,sz,b)>max){lines.push(cur);cur=""}cur+=ch}});
    if(cur)lines.push(cur)});return lines.length?lines:[""]}
/* a line of text as a JPEG picture on a given background, for the characters Helvetica doesn't have */
function pdfPic(s,sz,b,col,bg){const k=4,h=sz*1.5,w=Math.ceil(pdfWidth(s,sz,b))+2,c=document.createElement("canvas");c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);
  const x=c.getContext("2d");x.scale(k,k);x.fillStyle=bg;x.fillRect(0,0,w+1,h+1);x.fillStyle=col;x.font=pdfFont(sz,b);x.textBaseline="alphabetic";x.fillText(s,0,sz*1.1);
  return {bin:atob(c.toDataURL("image/jpeg",.92).split(",")[1]),pw:c.width,ph:c.height,w,h,base:sz*1.1}}
