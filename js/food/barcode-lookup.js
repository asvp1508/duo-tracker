/* ---------- barcode scanner: finding the food (Dec 24) ----------
   Asks Open Food Facts (free, made by volunteers, no key) for the label. Only the barcode number is sent.
   Foods you've scanned are remembered on this device, so they come up at once and never use Firebase. */
const BC_KEEP=200,BC_N=["kcal","p","c","f"];
const bcMem=()=>lsGet(".bcs",{});
function bcRemember(c,p){const m=bcMem();delete m["c"+c];m["c"+c]=p;const k=Object.keys(m);k.slice(0,Math.max(0,k.length-BC_KEEP)).forEach(x=>delete m[x]);lsSet(".bcs",m)}
const bcNum=v=>{const n=v===""||v==null?NaN:+v;return isFinite(n)&&n>=0?n:null};
/* {name, serv: "2 cookies (30 g)", g: grams or ml in a serving, u, s: numbers per serving, h: numbers per 100} or null without calories */
function bcParse(j){const p=j&&j.product,n=p&&p.nutriments;if(!n)return null;
  const per=k=>{const kj=bcNum(n["energy-kj_"+k])??bcNum(n["energy_"+k]),kcal=bcNum(n["energy-kcal_"+k])??(kj===null?null:kj/4.184);
    return kcal===null?null:{kcal,p:bcNum(n["proteins_"+k]),c:bcNum(n["carbohydrates_"+k]),f:bcNum(n["fat_"+k])}};
  const g=bcNum(p.serving_quantity)||0,h=per("100g");let s=per("serving");
  if(!s&&h&&g)s=Object.fromEntries(BC_N.map(k=>[k,h[k]===null?null:h[k]*g/100]));
  if(!s&&!h)return null;
  const T=v=>String(v||"").trim().replace(/\s+/g," "),brand=T(p.brands).split(",")[0].trim(),nm=T(p.product_name_en||p.product_name)||"Scanned food";
  return {name:(brand&&!nm.toLowerCase().includes(brand.toLowerCase())?brand+" "+nm:nm).slice(0,70),serv:T(p.serving_size).slice(0,40),g,u:p.serving_quantity_unit==="ml"||/\d\s*(ml|cl|l|fl)\b/i.test(p.serving_size||"")?"ml":"g",s,h}}
/* a food, null when it isn't in there, or throws a sentence to show */
async function bcFetch(c){
  const F="product_name,product_name_en,brands,serving_size,serving_quantity,serving_quantity_unit,nutriments",A=new AbortController(),t=setTimeout(()=>A.abort(),12e3);
  try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=${F}`,{credentials:"omit",referrerPolicy:"no-referrer",signal:A.signal});
    if(r.status===404)return null;
    if(r.status===429)throw "That's a lot of scans in one minute. Wait a moment and try again.";
    if(!r.ok)throw "The food database isn't answering right now. Try again in a minute.";
    return bcParse(await r.json())}
  catch(e){throw typeof e==="string"?e:"Couldn't reach the food database. Check your connection and try again."}
  finally{clearTimeout(t)}}
/* ui.bc = {st:"busy"|"ok"|"miss"|"err", code, p: the food, by:"serv"|"g", n: how many, err}. Lives only until you add or cancel. */
async function bcLook(code){const who=me,x=ui.bc={st:"busy",code},here=()=>ui.bc===x&&me===who;bcMissed="";fpClear();bcShow();
  try{let p=bcMem()["c"+code]||null;if(!p){p=await bcFetch(code);if(!here())return;if(p)bcRemember(code,p)}
    if(p)Object.assign(x,{st:"ok",p,by:p.s?"serv":"g",n:p.s?1:100});else x.st="miss"}
  catch(e){if(!here())return;x.st="err";x.err=typeof e==="string"?e:"Something went wrong. Try again."}
  bcShow()}
