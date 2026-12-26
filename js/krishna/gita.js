/* ---------- Krishna: his verses, looked up ----------
   Gemini can make verse numbers up, so the app holds the real ones: he is given the list, any number that isn't on it is taken out
   of what he says, and the real verse is shown on a card. */
const KR_ALL=new Map([...GITA,...Object.values(KR_V).flat()]);
const krVerses=()=>"VERSES (chapter.verse, then the meaning)\n"+Object.entries({...KR_V,"any moment":GITA}).map(([k,L])=>"For "+k+":\n"+L.map(v=>v.join(" ")).join("\n")).join("\n");
/* "(Gita 2.47)" stays if it's real. A made-up number goes, the words stay. */
const KR_REF=/(\()?(?:the\s+)?(?:Bhagavad[\s-]+)?(?:Gita|BG)[\s,]*(\d{1,2})[.:](\d{1,3})(?:\s*[-–]\s*[\d.]+)?(\))?/gi;
const krClean=t=>String(t||"").replace(KR_REF,(m,a,c,v,b)=>KR_ALL.has(+c+"."+ +v)?m:a&&b?"":(a||"")+"the Gita"+(b||"")).replace(/ +([.,!?])/g,"$1");
/* numbers the way they come out of a spoken line: "chapter two, verse forty-seven" */
const KR_N="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "),KR_T="twenty thirty forty fifty sixty seventy".split(" ");
function krNum(w){if(/^\d+$/.test(w))return +w;const [a,b]=String(w).toLowerCase().split(/[\s-]+/),t=KR_T.indexOf(a);if(t<0)return KR_N.indexOf(a);const n=KR_N.indexOf(b);return t*10+20+(n>0&&n<10?n:0)}
/* the real verses named in some words, in order, two at most */
function krFind(t){const L=[];t=String(t||"");
  for(const m of t.matchAll(KR_REF))L.push([m.index,+m[2]+"."+ +m[3]]);
  for(const m of t.matchAll(/chapter\s+(\w+)[\s,]+(?:and\s+)?verse\s+(\d+|[a-z]+(?:[\s-](?:one|two|three|four|five|six|seven|eight|nine)\b)?)/gi))L.push([m.index,krNum(m[1])+"."+krNum(m[2])]);
  return [...new Set(L.sort((a,b)=>a[0]-b[0]).map(x=>x[1]))].filter(r=>KR_ALL.has(r)).slice(0,2)}
const krCard=r=>`<figure class="krv"><p lang="sa">${esc(KR_SK[r]||"").replace("। ","।<br>")}</p><blockquote>${esc(KR_ALL.get(r))}</blockquote><figcaption>Bhagavad Gita ${r}</figcaption></figure>`;
const krCards=t=>krFind(t).map(krCard).join("");
