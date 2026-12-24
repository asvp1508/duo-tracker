/* See the math, step 3: works out what kind of shape an equation is.
   kind "height": z = something with x and y. "solid": any other equation with x, y and z. "flat": only x and y, so it's a curve
   that can be pulled into a sheet or spun around an axis (spin "x" or "y"). Any other letter becomes a slider. */
function m3Read(text){
  const sides=text.replace(/<=|>=|[<>≤≥]/g,"=").split("=");
  if(!text.trim())throw Error("Type an equation");
  if(sides.length>2)throw Error("Use just one = sign");
  if(sides.length===2&&!sides[1].trim())throw Error("Keep going, what does it equal?");
  if(sides.length===2&&!sides[0].trim())throw Error("Something is missing before the =");
  let L=m3Parse(sides[0]),R=sides.length>1?m3Parse(sides[1]):null;
  if(!R){const v=m3Vars(L);if(["z","rho","phi"].some(k=>v.has(k)))throw Error("Add = and a number to finish it");
    [L,R]=[["v",["y","r","theta"].some(k=>v.has(k))?"z":"y"],L]}
  const is=(t,k)=>t[0]==="v"&&t[1]===k,all=m3Vars(["-",L,R]),letters=[...all].filter(k=>!M3_VAR[k]).sort();
  if(letters.length>5)throw Error("That has too many letters. Use x, y, z and up to 5 others");
  if(letters.length===all.size)throw Error("Use x, y or z so there's something to draw");
  for(const k of ["y","z"])if(is(R,k)&&!m3Vars(L).has(k))[L,R]=[R,L];
  const deep=t=>["z","rho","phi"].some(k=>m3Vars(t).has(k)),base={L,R,letters};
  if(is(L,"z")&&!deep(R))return {...base,kind:"height",f:m3Fn(R,letters)};
  const F=m3Fn(["-",L,R],letters);
  if(deep(["-",L,R]))return {...base,kind:"solid",F};
  const curve=is(L,"y")&&!m3Vars(R).has("y")&&!m3Vars(R).has("r")&&!m3Vars(R).has("theta")?m3Fn(R,letters):null;
  return {...base,kind:"flat",F,curve}}
/* the equation as one function that is 0 on the shape and changes sign across it */
function m3Zero(eq,p,spin){
  if(eq.kind==="height"){const f=eq.f;return (x,y,z)=>z-f(x,y,0,p)}
  const F=eq.F,c=eq.curve;
  if(eq.kind==="flat"&&spin==="x")return c?(x,y,z)=>Math.sqrt(y*y+z*z)-Math.abs(c(x,0,0,p)):(x,y,z)=>F(x,Math.sqrt(y*y+z*z),0,p);
  if(eq.kind==="flat"&&spin==="y")return (x,y,z)=>F(Math.sqrt(x*x+z*z),y,0,p);
  return (x,y,z)=>F(x,y,z,p)}
/* what the equation looks like after stretching: x becomes x/1.5 and so on */
function m3Now(eq,s){const swap={};["x","y","z"].forEach((k,i)=>{if(Math.abs(s[i]-1)>.005)swap[k]=k+"/"+m3Num(s[i])});
  const polar=["r","theta","rho","phi"].some(k=>m3Vars(["-",eq.L,eq.R]).has(k));
  return !Object.keys(swap).length||polar?"":m3Text(eq.L,swap)+" = "+m3Text(eq.R,swap)}
