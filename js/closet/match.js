/* ---------- digital closet: putting outfits together ----------
   Every mix of what's clean is scored on warmth, rain, how the colors sit together, how dressed up the pieces are, and when you
   last wore them. The list then avoids showing the same piece over and over. No AI and nothing sent anywhere. */
const clKeyOf=ids=>[...ids].sort().join("-");
function clColors(L){const C=L.map(x=>x.c&&x.c[0]).filter(c=>c&&!clNeutral(c)).map(c=>clHsl(c).h);if(C.length<2)return C.length?.5:.15;
  let s=0;for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const d=Math.abs(C[i]-C[j]),a=Math.min(d,360-d);s+=a<28?.35:a>150?.2:a<60?-.4:-1}return s}
/* days since each piece was last worn, before the day being dressed for */
function clRest(day){const R={};clAll("w_").forEach(w=>{if(w.id>=day)return;const n=Math.round((parseD(day)-parseD(w.id))/864e5);(w.ids||[]).forEach(i=>{R[i]=Math.min(R[i]??999,n)})});return R}
function clScore(L,w,rest){const c=w?w.c:18,K=L.map(clKind),sum=K.reduce((a,k)=>a+k[2],0),d=sum-clNeed(c),f=K.filter(k=>k[1]!=="extra").map(k=>k[3]);
  let s=clColors(L)-(d<0?-d*1.5:Math.max(0,d-.4)*1.1)-Math.max(0,Math.max(...f)-Math.min(...f)-.6)*.9;
  L.forEach(x=>{const sl=clSlot(x),r=rest[x.id]??30;
    if(x.k==="shorts"&&c<14)s-=2;if(x.k==="sandals"&&(c<16||clWet(w)))s-=2;if(x.k==="boots"&&clWet(w))s+=.9;if(x.k==="boots"&&c>22)s-=1.2;
    if(sl==="layer"&&c>20)s-=1.2;
    if((sl==="top"||sl==="one")&&r<7)s-=(7-r)*.35;else if(sl==="bottom"&&r<3)s-=(3-r)*.4;else if(sl==="layer"&&r<2)s-=.2;
    if(r>=14)s+=.15});
  return s}
/* the best 24, different from each other. pin = pieces you tapped to keep. */
function clMix(items,w,pin,day){const by=k=>{const L=items.filter(x=>clSlot(x)===k&&!x.wash),p=L.filter(x=>pin.includes(x.id));return p.length?p.slice(0,1):L},rest=clRest(day);
  const T=by("top"),B=by("bottom"),O=by("one"),F=by("feet"),Y=by("layer"),X=by("extra"),pinned=k=>k.some(x=>pin.includes(x.id)),feet=F.length?F:[null],lay=pinned(Y)?Y:[null,...Y],all=[];
  const base=[...(pinned(O)?[]:T.flatMap(t=>B.map(b=>[t,b]))),...(pinned(T)||pinned(B)?[]:O.map(o=>[o]))];
  /* a big closet makes millions of mixes, so only the 400 best bases go on to get shoes and a layer */
  base.map(b=>({b,s:clColors(b)-b.reduce((a,x)=>a+Math.max(0,5-(rest[x.id]??30))*.3+(x.k==="shorts"&&w&&w.c<14?3:0),0)})).sort((a,b)=>b.s-a.s).slice(0,400)
    .forEach(({b})=>feet.forEach(f=>lay.forEach(y=>{const L=[...b,y,f].filter(Boolean);all.push({L,s:clScore(L,w,rest)})})));
  all.sort((a,b)=>b.s-a.s);const pool=all.slice(0,600),out=[],seen={};
  while(out.length<24&&pool.length){let bi=0,bs=-1e9;pool.forEach((o,i)=>{const s=o.s-o.L.reduce((a,x)=>a+(seen[x.id]||0)*(clSlot(x)==="feet"?.12:.45),0);if(s>bs){bs=s;bi=i}});
    const o=pool.splice(bi,1)[0];o.L.forEach(x=>{seen[x.id]=(seen[x.id]||0)+1});
    /* one extra, when it helps: something warm on a cold day, or the one you kept */
    const cold=w&&w.c<8,e=pinned(X)?X[0]:X.filter(x=>x.k==="bag"||(cold?/^(beanie|scarf)$/.test(x.k):x.k==="hat"&&w&&w.c>18&&!clWet(w)))[out.length%3===0?0:out.length%4];
    out.push([...o.L,...(e?[e]:[])].map(x=>x.id))}
  return out}
/* worked out again only when something that matters changed */
let clMemo={k:"",v:[]};
function clDeck(){const items=clItems(),w=clSky(),day=clDate(),pin=ui.clPin||[],k=[me,day,w&&[w.hi,w.lo,w.rain,w.code],pin,items.map(x=>x.id+x.t),clAll("w_").map(x=>x.id+x.t)].join();
  if(clMemo.k!==k)clMemo={k,v:clMix(items,w,pin,day)};return clMemo.v}
/* what's still missing before there can be an outfit */
function clMissing(){const s=new Set(clItems().filter(x=>!x.wash).map(clSlot));if(s.has("one")||(s.has("top")&&s.has("bottom")))return "";return s.has("top")?"a bottom":s.has("bottom")?"a top":"a top and a bottom"}
