/* Ask Duo: which days a question is about. Gives {a,b,l} (first day, last day, label), with day:true for a single day,
   night:true for "last night" and dow:[0-6] when only some weekdays count. null means no period was named. */
const ASK_MON=["january","february","march","april","may","june","july","august","september","october","november","december"];
const ASK_DAY=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
const ASK_MRE="(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)";
const ASK_DRE="(sunday|monday|tuesday|wednesday|thursday|friday|saturday)";
const askMon=w=>ASK_MON.findIndex(m=>m.startsWith(w.slice(0,3)));
const askYmd=(y,m,d)=>y+"-"+pad(m+1)+"-"+pad(d);
const askEnd=(y,m)=>dk(new Date(y,m+1,0));
/* the most recent one that isn't in the future (or the next one, for "what's due on …") */
function askMonDay(m,d,y,ahead){const t=today(),Y=+t.slice(0,4);if(y)return askYmd(y,m,d);const s=askYmd(Y,m,d);return ahead?(s<t?askYmd(Y+1,m,d):s):(s>t?askYmd(Y-1,m,d):s)}
function askWeekday(w,ahead){const t=today(),n=(parseD(t).getDay()-ASK_DAY.indexOf(w)+7)%7;return ahead?addDays(t,(7-n)%7):addDays(t,-n)}
function askPeriod(Q,ahead){const t=today(),T=re=>askTake(Q,re),D=(d,l)=>({a:d,b:d,l:l||askDate(d),day:true}),N=(n,l)=>({a:addDays(t,-n+1),b:t,l});let m;
  if(T(/\b(?:last night|tonight)\b/))return {...D(t,"last night"),night:true};
  if(T(/\btoday(?:'s)?\b|\bthis morning\b/))return D(t,"today");
  if(T(/\byesterday(?:'s)?\b/))return D(addDays(t,-1),"yesterday");
  if(ahead){if(T(/\btomorrow\b/))return D(addDays(t,1),"tomorrow");
    if(T(/\bnext week\b/)){const a=addDays(wkOf(t),7);return {a,b:addDays(a,6),l:"next week"}}
    if(T(/\bnext month\b/)){const d=parseD(t),y=d.getFullYear(),mo=d.getMonth()+1,f=new Date(y,mo,1);return {a:dk(f),b:askEnd(f.getFullYear(),f.getMonth()),l:"next month"}}
    if(m=T(/\bnext (\d+) (day|week)s?\b/))return {a:t,b:addDays(t,m[1]*(m[2]==="week"?7:1)),l:"the next "+askPl(+m[1],m[2])}}
  if(m=T(/\b(\d+) days? ago\b/))return D(addDays(t,-m[1]));
  if(m=T(/\b(\d+) weeks? ago\b/)){const a=addDays(wkOf(t),-7*m[1]);return {a,b:addDays(a,6),l:askPl(+m[1],"week")+" ago"}}
  if(m=T(/\b(this|last|past|over the) weekend\b/)){const d=parseD(t).getDay(),sat=addDays(t,m[1]==="this"?(d===0?-1:6-d):(d===0?-8:-d-1));return {a:sat,b:addDays(sat,1),l:m[1]==="this"?"this weekend":"last weekend"}}
  if(T(/\b(?:so far )?this week(?:'s)?\b/))return ahead?{a:t,b:addDays(wkOf(t),6),l:"this week"}:{...win(S,"wk"),l:"this week"};
  if(T(/\b(?:last|previous) week(?:'s)?\b/))return {...win(S,"lwk"),l:"last week"};
  if(T(/\bpast week\b/))return N(7,"the last 7 days");
  if(T(/\bthis month\b/))return {a:t.slice(0,8)+"01",b:ahead?askEnd(+t.slice(0,4),+t.slice(5,7)-1):t,l:"this month"};
  if(T(/\b(?:last|previous) month\b/)){const b=addDays(t.slice(0,8)+"01",-1);return {a:b.slice(0,8)+"01",b,l:"last month"}}
  if(T(/\bpast month\b/))return N(30,"the last 30 days");
  if(T(/\bthis year\b/))return {a:t.slice(0,5)+"01-01",b:t,l:"this year"};
  if(T(/\blast year\b/)){const y=+t.slice(0,4)-1;return {a:y+"-01-01",b:y+"-12-31",l:"last year"}}
  if(m=T(/\b(?:last|past|previous) (\d+) (day|night|week|month)s?\b/)){const n=m[1]*({week:7,month:30}[m[2]]||1);return N(n,"the last "+askPl(+m[1],m[2]))}
  const since=/\bsince (?:last )?(?=\S)/.test(Q.s)&&new RegExp("\\bsince (?:last )?(?:"+ASK_MRE+"|"+ASK_DRE+"|\\d+/\\d+)").test(Q.s);
  const out=(d,l)=>{if(!since)return l?null:D(d);Q.s=Q.s.replace(/\bsince (?:last )?/," ");return {a:d,b:t,l:"since "+askDate(d)}};
  if(m=T(new RegExp("\\b"+ASK_MRE+" (\\d{1,2})(?:st|nd|rd|th)?(?: (20\\d\\d))?\\b")))return out(askMonDay(askMon(m[1]),+m[2],m[3],ahead));
  if((m=Q.s.match(/\b(\d{1,2})\/(\d{1,2})\b/))&&+m[1]<13&&m[1]>0){T(/\b\d{1,2}\/\d{1,2}\b/);return out(askMonDay(m[1]-1,+m[2],0,ahead))}
  if(m=T(new RegExp("\\b(?:in|during|of|for|since|last|this) "+ASK_MRE+"(?: (20\\d\\d))?\\b"))||(/\bmay\b/.test(Q.s)?null:T(new RegExp("\\b"+ASK_MRE+"(?: (20\\d\\d))?\\b")))){
    const mo=askMon(m[1]),a=askMonDay(mo,1,m[2],ahead),y=+a.slice(0,4);if(/since/.test(m[0]))return {a,b:t,l:"since "+askDate(a)};
    const e=askEnd(y,mo);return {a,b:!ahead&&e>t?t:e,l:ASK_MON[mo][0].toUpperCase()+ASK_MON[mo].slice(1)+(y===+t.slice(0,4)?"":" "+y)}}
  if(m=T(new RegExp("\\b(?:on |every |each )?"+ASK_DRE.slice(0,-1)+")s\\b"))){const i=ASK_DAY.indexOf(m[1]);return {a:"",b:t,l:"on "+ASK_DAY[i][0].toUpperCase()+ASK_DAY[i].slice(1)+"s",dow:[i]}}
  if(T(/\b(?:on |over )?(?:the )?weekends\b/))return {a:"",b:t,l:"on weekends",dow:[0,6]};
  if(T(/\b(?:on )?weekdays\b|\bon school nights\b/))return {a:"",b:t,l:"on weekdays",dow:[1,2,3,4,5]};
  if(m=T(new RegExp("\\b(?:on |last |this )?"+ASK_DRE+"\\b"))){let d=askWeekday(m[1],ahead);if(/last/.test(m[0])&&d===t)d=addDays(t,-7);return out(d)}
  return null}
const askIn=(P,d)=>!P||(d>=P.a&&d<=P.b&&(!P.dow||P.dow.includes(parseD(d).getDay())));
