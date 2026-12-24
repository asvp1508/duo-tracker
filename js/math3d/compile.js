/* See the math, step 2: turns the tree into a fast function, and back into readable text. Only our own names and numbers
   ever reach the generated code, never what was typed. */
const M3_VAR={x:"x",y:"y",z:"z",r:"Math.sqrt(x*x+y*y)",theta:"Math.atan2(y,x)",rho:"Math.sqrt(x*x+y*y+z*z)",phi:"Math.acos(z/Math.sqrt(x*x+y*y+z*z))"};
/* powers: a negative number has a real cube root (or fifth...), which Math.pow doesn't give */
function m3Pow(a,b){if(a>=0||Number.isInteger(b))return Math.pow(a,b);
  for(const q of [3,5,7,9]){const p=b*q;if(Math.abs(p-Math.round(p))<1e-9)return (Math.round(p)%2?-1:1)*Math.pow(-a,b)}return NaN}
const m3Sq=a=>a*a,m3Cu=a=>a*a*a,m3Qd=a=>{a*=a;return a*a};
function m3Vars(t,out=new Set()){if(t[0]==="v")out.add(t[1]);else if(t[0]==="f")t[2].forEach(a=>m3Vars(a,out));else if(t[0]!=="n")t.slice(1).forEach(a=>m3Vars(a,out));return out}
function m3Js(t,letters){const j=a=>m3Js(a,letters);
  switch(t[0]){
    case "n":return `(${t[1]})`;
    case "v":return M3_VAR[t[1]]||`p[${letters.indexOf(t[1])}]`;
    case "neg":return `(-${j(t[1])})`;
    case "f":return `(${M3_FN[t[1]]}(${t[2].map(j).join(",")}))`;
    case "^":{const n=t[2][0]==="n"&&{2:"m3Sq",3:"m3Cu",4:"m3Qd"}[t[2][1]];return n?`${n}(${j(t[1])})`:`m3Pow(${j(t[1])},${j(t[2])})`}
    default:return `(${j(t[1])}${t[0]}${j(t[2])})`}}
const m3Fn=(t,letters)=>new Function("m3Sq","m3Cu","m3Qd","m3Pow",`return (x,y,z,p)=>${m3Js(t,letters)}`)(m3Sq,m3Cu,m3Qd,m3Pow);
const m3Num=v=>{const a=Math.abs(v),s=a>=1000||a&&a<.01?v.toPrecision(3):String(+v.toFixed(2));return String(+s).replace("-","−")};
/* the tree as text again, with x, y or z swapped for something else: swap = {x:"x/1.5"} */
function m3Text(t,swap={}){
  const P={"+":1,"-":1,neg:1,"*":2,"/":2,"^":3},w=(a,min)=>{const s=m3Text(a,swap),k=a[0]==="v"&&swap[a[1]]?2:P[a[0]]||9;return k<min?`(${s})`:s};
  switch(t[0]){
    case "n":return t[1]===Math.PI?"π":t[1]===Math.E?"e":m3Num(t[1]);
    case "v":return swap[t[1]]||{theta:"θ",phi:"φ",rho:"ρ"}[t[1]]||t[1];
    case "neg":return "−"+w(t[1],2);
    case "f":return t[1]==="abs"?`|${m3Text(t[2][0],swap)}|`:t[1]+"("+t[2].map(a=>m3Text(a,swap)).join(", ")+")";
    case "^":{const e=t[2],up=e[0]==="n"&&Number.isInteger(e[1])&&e[1]>=0?[...String(e[1])].map(d=>M3_SUP[d]).join(""):"";
      return t[1][0]==="f"&&up&&t[1][1]!=="abs"?t[1][1]+up+m3Text(t[1],swap).slice(t[1][1].length):w(t[1],4)+(up||"^"+w(e,4))}
    case "*":{const b=t[2],tight=t[1][0]==="n"&&b[0]!=="n"&&!(b[0]==="^"&&b[1][0]==="n");return w(t[1],2)+(tight?"":" · ")+w(b,2)}
    case "/":return w(t[1],2)+"/"+w(t[2],3);
    default:return w(t[1],1)+(t[0]==="-"?" − ":" + ")+w(t[2],t[0]==="-"?2:1)}}
