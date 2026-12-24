/* See the math, step 1: reads typed math ("2x sin y", "x²", "|x|", "sin^2(x)") into a small tree.
   Tree nodes: ["n",number] ["v",name] ["neg",a] ["+",a,b] (also - * / ^) ["f",function,[args]]. Problems throw a plain-words message. */
const M3_FN={sin:"Math.sin",cos:"Math.cos",tan:"Math.tan",asin:"Math.asin",acos:"Math.acos",atan:"Math.atan",sinh:"Math.sinh",cosh:"Math.cosh",tanh:"Math.tanh",
  sec:"1/Math.cos",csc:"1/Math.sin",cot:"1/Math.tan",sqrt:"Math.sqrt",cbrt:"Math.cbrt",abs:"Math.abs",exp:"Math.exp",ln:"Math.log",log:"Math.log10",
  floor:"Math.floor",ceil:"Math.ceil",sign:"Math.sign",min:"Math.min",max:"Math.max"};
const M3_NAMES=new RegExp("(?:"+["arcsin","arccos","arctan",...Object.keys(M3_FN),"theta","phi","rho","pi"].sort((a,b)=>b.length-a.length).join("|")+")","y");
const M3_SWAP={"×":"*","·":"*","⋅":"*","÷":"/","−":"-","–":"-","√":" sqrt ","∛":" cbrt ","π":" pi ","θ":" theta ","φ":" phi ","ϕ":" phi ","ρ":" rho ","[":"(","]":")","{":"(","}":")"};
const M3_SUP="⁰¹²³⁴⁵⁶⁷⁸⁹";
function m3Lex(text){
  const s=text.toLowerCase().replace(/\*\*/g,"^").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>"^"+[...m].map(c=>M3_SUP.indexOf(c)).join("")+" ").replace(/[^\x00-\x7f]/g,c=>M3_SWAP[c]||c),T=[];
  for(let i=0;i<s.length;){const c=s[i];if(/\s/.test(c)){i++;continue}
    const n=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(n){T.push(["n",+n[0]]);i+=n[0].length;continue}
    M3_NAMES.lastIndex=i;const w=M3_NAMES.exec(s);
    if(w){const k=w[0].replace("arc","a");T.push([M3_FN[k]?"f":"v",k]);i+=w[0].length;continue}
    if(/[a-z]/.test(c)){T.push(["v",c]);i++;continue}
    if("+-*/^(),|".includes(c)){T.push([c]);i++;continue}
    throw Error(`I can't read "${c}"`)}
  return T}
function m3Parse(text){
  const T=m3Lex(text);let i=0,bars=0;
  const at=k=>T[i]&&T[i][0]===k,need=k=>{if(!at(k))throw Error(k==="|"?"A | is missing its partner":`A ${k} is missing`);i++};
  /* can the next token start a new factor? That's what makes 2x and x(y+1) multiply. */
  const starts=()=>at("n")||at("v")||at("f")||at("(")||at("|")&&!bars;
  const sum=()=>{let a=prod();while(at("+")||at("-")){const o=T[i++][0];a=[o,a,prod()]}return a};
  const prod=()=>{let a=signed();for(;;){if(at("*")||at("/")){const o=T[i++][0];a=[o,a,signed()]}else if(starts())a=["*",a,power()];else return a}};
  const signed=()=>{if(at("-")){i++;return ["neg",signed()]}if(at("+")){i++;return signed()}return power()};
  const power=()=>{const a=atom();if(!at("^"))return a;i++;return ["^",a,signed()]};
  /* sin 2x cos y is sin(2x)·cos(y): without brackets a function takes everything up to the next function */
  const bare=()=>{let a=signed();while(starts()&&!at("f")&&!at("("))a=["*",a,power()];return a};
  const atom=()=>{const t=T[i++];if(!t)throw Error("Keep going, something is missing at the end");
    if(t[0]==="n")return t;
    if(t[0]==="v")return t[1]==="pi"?["n",Math.PI]:t[1]==="e"?["n",Math.E]:t;
    if(t[0]==="("){const was=bars;bars=0;const a=sum();need(")");bars=was;return a}
    if(t[0]==="|"){bars++;const a=sum();need("|");bars--;return ["f","abs",[a]]}
    if(t[0]==="f"){let up=null;if(at("^")){i++;up=at("-")?(i++,["neg",atom()]):atom()}
      let args;if(at("(")){i++;const was=bars;bars=0;args=[sum()];while(at(",")){i++;args.push(sum())}need(")");bars=was}
      else{if(!T[i])throw Error(`${t[1]} of what?`);args=[bare()]}
      const f=["f",t[1],args];return up?["^",f,up]:f}
    throw Error(t[0]===")"?"There's an extra )":`Something is missing before ${t[0]}`)};
  const a=sum();if(T[i])throw Error(at(")")?"There's an extra )":`I got lost at ${T[i][1]||T[i][0]}`);return a}
