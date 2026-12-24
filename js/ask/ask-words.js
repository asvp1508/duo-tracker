/* ---------- Ask Duo ----------
   Type a question about yourself in the search box ("when did I last sleep 8 hours?") and it's worked out from your own
   logs, on this device, with no AI and nothing sent anywhere. The question is read piece by piece: each piece that is
   understood is taken out of Q.s, and any real word left over is shown to you, so a half-understood question never
   looks like a sure answer. Files: ask-words (this), ask-period (which days), ask-limits ("8 hours", "after midnight"),
   ask-topics + ask-topics-body (what you're asking about), ask-ops + ask-compare (the maths), ask-facts (tests, grades,
   streaks, records), ask-run (puts it together), ask-view (what you see). */
const ASK_NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirty:30,couple:2};
const ASK_UNITS="hours?|hrs?|minutes?|mins?|days?|nights?|weeks?|months?|times|glasses|cups";
/* words that carry no meaning of their own, so they're never reported as "skipped" */
const ASK_FILL=new Set(("i i'm i've im ive me my mine myself the a an did do does done doing have has had having is was were am are been be being in on at of for to from with and or that this it its it's by as "+
  "how when what what's whats when's whens which who much many long often time times day days night nights morning mornings week weeks month months year hour hours minute minutes total totally all ever overall altogether "+
  "get got getting go goes went gone going spend spent spending put into so far actually really just please tell show give know there then than last next more most less least best worst "+
  "usually usual average normally typically typical per each every any some amount number since ago up out about log logged logging duo hey ok vs versus compared or not only same work worked working take took taking make made "+
  "eat ate eaten drink drank drunk train trained training hit do reviewed review finished finish finishing completed complete glasses cups left right now currently have practice practiced practise practised it's record top highest longest").split(" "));
function askNew(q){let s=" "+String(q||"").toLowerCase().replace(/[’‘]/g,"'").replace(/[?!,;:"“”()]+(?=\s|$)|["“”()]/g," ").replace(/\.(?=\s|$)/g," ").replace(/\s+/g," ")+" ";
  s=s.replace(new RegExp("\\b(?:a )?("+Object.keys(ASK_NUM).join("|")+")(?: of)? (?="+"(?:"+ASK_UNITS+"|and a half)\\b)","g"),(m,w)=>ASK_NUM[w]+" ");
  s=s.replace(/\ban? (?=(?:hour|minute)\b|(?:day|week|month) ago\b)/g,"1 ");
  s=s.replace(/\b(\d+) and a half (?=hours?)/g,(m,b)=>+b+.5+" ").replace(/\b(\d+) ?h(?:ours?|rs?)? (?:and )?(\d+) ?m(?:in(?:ute)?s?)?\b/g,(m,h,n)=>+h*60+ +n+" minutes").replace(/\b(\d+) hours? and a half\b/g,(m,h)=>+h+.5+" hours");
  return {raw:String(q||"").trim(),s,full:s}}
/* find a piece, take it out, hand back the match */
function askTake(Q,re){const m=Q.s.match(re);if(m)Q.s=Q.s.replace(re," | ");return m}
const askHas=(Q,re)=>re.test(Q.full);
const askLeft=Q=>Q.s.split(/[\s|]+/).map(w=>w.replace(/^'+|'+$/g,"")).filter(w=>w&&!ASK_FILL.has(w)&&/[a-z0-9]/.test(w));
/* Which of your own names (subjects, exercises, foods, skills…) does the question mention? "calc" finds AP Calculus BC,
   "apush" finds AP US History. Takes the matched words out. L is a list of names; gives back the ones that fit best. */
const ASK_COMMON=new Set("day days class time work test tests week hour hours grade home best good most last long over food gym his her goal study sleep water phone money mood".split(" "));
function askName(Q,L){const words=askLeft(Q).filter(w=>w.length>2&&!ASK_COMMON.has(w)),hit=new Map();
  L.forEach(n=>{const nw=String(n).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),ini=nw.map((w,i)=>nw.slice(0,i).join("")+w[0]+nw.slice(i+1).map(x=>x[0]).join(""));
    const got=words.filter(w=>{const b=w.replace(/(?:es|s|ing|ed)$/,"");return nw.some(x=>x.startsWith(w)||(b.length>2&&x.startsWith(b)))||(nw.length>1&&ini.some(x=>x===w||(w.length>3&&x.startsWith(w))))});
    if(got.length)hit.set(n,got)});
  if(!hit.size)return [];const top=Math.max(...[...hit.values()].map(g=>g.length)),out=[...hit].filter(([,g])=>g.length===top);
  const used=new Set(out.flatMap(([,g])=>g));Q.s=Q.s.split(" ").map(w=>used.has(w)?"|":w).join(" ");return out.map(([n])=>n)}
const askPl=(n,w)=>n.toLocaleString("en-US")+" "+w+(n===1?"":"s");
const askDate=d=>niceDate(d)+(d.slice(0,4)===today().slice(0,4)?"":", "+d.slice(0,4));
