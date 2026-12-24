/* ---------- barcode scanner: reading the bars (Dec 24) ----------
   Uses the phone's own barcode reader where there is one (Chrome on Android). iPhones and most laptops don't have one, so those
   download a small open source reader (zxing-wasm, MIT, about 1 MB) the first time. Camera frames never leave the device. */
const BC_LIB="https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/";
/* the exact files we tested; the browser refuses anything else */
const BC_JS="sha384-4bgR7L4gLLFj4JAqkIitb1UdvY6YljSWi2e40joYsNNWINRFTKQuWvMBMVIeFOgh",BC_WASM="sha384-e1dVFHrX4R8BrSuqYyKC65taezRJ6znlrUR+y30+08/evqUQM6lF441rMNJmrBbu";
/* the last digit of a product barcode is worked out from the others, so a misread or typo shows */
function bcGood(c){if(!/^(\d{8}|\d{12,14})$/.test(c))return false;const s=[...c].reverse().slice(1).reduce((a,d,i)=>a+d*(i%2?1:3),0);return (10-s%10)%10===+c.slice(-1)}
/* the short 8-digit code on small US packs, written out in full */
function bcLong(c){if(!/^[01]\d{7}$/.test(c))return c;const [n,a,b,x,y,z,k,d]=c,m=k<"3"?a+b+k+"0000"+x+y+z:k==="3"?a+b+x+"00000"+y+z:k==="4"?a+b+x+y+"00000"+z:a+b+x+y+z+"0000"+k;return n+m+d}
/* what someone typed or a reader returned, as a full code, or "" */
function bcClean(t,short){const c=String(t||"").replace(/\D/g,""),l=bcLong(c);return !short&&bcGood(c)?c:bcGood(l)?l:bcGood(c)?c:""}
let bcRead_=null;
function bcReader(){return bcRead_||(bcRead_=bcMake().catch(e=>{bcRead_=null;throw e}))}
async function bcMake(){
  if(window.BarcodeDetector){try{const F=["ean_13","ean_8","upc_a","upc_e"],has=await BarcodeDetector.getSupportedFormats();
    if(F.every(f=>has.includes(f))){const d=new BarcodeDetector({formats:F});return async cv=>(await d.detect(cv)).map(r=>bcClean(r.rawValue,r.format==="upc_e")).find(Boolean)||""}}catch(e){}}
  const wasm=fetch(BC_LIB+"reader/zxing_reader.wasm",{integrity:BC_WASM}).then(r=>{if(!r.ok)throw new Error("wasm "+r.status);return r.arrayBuffer()});
  const js=window.ZXingWASM?0:new Promise((ok,no)=>{const s=document.createElement("script");Object.assign(s,{src:BC_LIB+"iife/reader/index.js",integrity:BC_JS,crossOrigin:"anonymous",onload:ok,onerror:()=>no(new Error("reader"))});document.head.appendChild(s)});
  const [wasmBinary]=await Promise.all([wasm,js]);
  await ZXingWASM.prepareZXingModule({overrides:{wasmBinary},fireImmediately:true});
  return async cv=>{const L=await ZXingWASM.readBarcodes(cv.getContext("2d").getImageData(0,0,cv.width,cv.height),{formats:["EAN13","EAN8","UPCA","UPCE"],tryHarder:true,maxNumberOfSymbols:1});
    return L.filter(r=>r.isValid).map(r=>bcClean(r.text,/^UPC-?E$/i.test(r.format))).find(Boolean)||""}}
