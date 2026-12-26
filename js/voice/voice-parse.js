/* ---------- talk to Duo: things it understands by itself (Dec 24) ----------
   "yo, add water" works right away: no key, no internet, no waiting. voLocal(text) gives back the same actions the coach
   uses (coach-actions.js), or null when the sentence needs the AI (voice-ai.js). Each pattern has to match the WHOLE
   sentence, so "add water and I had a dosa" is never half understood. */
const VO_NUM={a:1,an:1,another:1,some:1,one:1,two:2,"a couple":2,couple:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12};
const VO_N="\\d+|a couple|"+Object.keys(VO_NUM).filter(k=>k!=="a couple").join("|");
const voN=s=>s?VO_NUM[s.toLowerCase()]||+s:1;
const VO_PRE=/^(?:yo+|hey|hi|ok(?:ay)?|um+|uh+|so|like|alright|bro|dude|duo|coach|krishna|please|can you|could you|just|also|then|and)\b[\s,]*/i;
const VO_POST=/[\s,]*\b(?:please|for me|bro|dude|thanks|thank you|real quick|right now)$/i;
function voClean(t){t=String(t||"").replace(/[’‘]/g,"'").replace(/[!?"“”]/g," ").replace(/[.,\s]+$/,"").replace(/\s+/g," ").trim();
  for(let was="";was!==t;){was=t;t=t.replace(VO_PRE,"").replace(VO_POST,"").trim()}return t}
const voRe=s=>new RegExp("^(?:"+s+")$","i");
const VO_WATER=voRe(`(?:i )?(?:just )?(?:add|log|track|put|drank|drink|had|have|finished|got)?(?: in)? ?(?:(${VO_N}) )?(?:more )?(?:(?:glass(?:es)?|cups?) of water|glass(?:es)?|waters?)(?: today)?`);
const VO_UNWATER=voRe(`(?:remove|take off|take away|delete|minus) (?:(${VO_N}|the|that|my) )?(?:last )?(?:(?:glass(?:es)?|cups?) of water|glass(?:es)?|waters?)`);
const VO_SLEEP=(()=>{const T="(\\d{1,2}|"+Object.keys(VO_NUM).slice(5).join("|")+"|one|two|midnight)(?::?(\\d\\d))?(?: ?o'clock)?(?: ?([ap])\\.?m\\.?)?";
  return voRe(`(?:i )?(?:slept|fell asleep|went to (?:bed|sleep)) (?:at|from|around) ${T}(?:,? (?:and|then|to|until|till))*(?: i)?(?: woke(?: up)?| got up| was up)?(?: at| around)? ${T}`)})();
/* bedtimes without am/pm: 8 to 11 is the evening, 12 to 7 is after midnight. Waking up is the morning. */
function voTime(h,m,ap,bed){if(/midnight/i.test(h))return "00:00";h=VO_NUM[h.toLowerCase()]||+h;m=+m||0;if(h>23||m>59)return "";
  if(h<=12){if(ap)h=h%12+(/p/i.test(ap)?12:0);else if(bed)h=h===12?0:h>=8?h+12:h}return pad(h)+":"+pad(m)}
const VO_DAYS=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
const VO_WHEN=new RegExp("\\s*\\b(?:(?:by|on|for|due) )?(today|tonight|tomorrow|"+VO_DAYS.join("|")+")$","i");
function voTodo(txt){const m=VO_WHEN.exec(txt);let due="";
  if(m){const w=m[1].toLowerCase(),i=VO_DAYS.indexOf(w);due=addDays(today(),w==="tomorrow"?1:i<0?0:(i-parseD(today()).getDay()+7)%7||7);txt=txt.slice(0,m.index)}
  txt=txt.trim();return txt?[{type:"todo",text:txt[0].toUpperCase()+txt.slice(1),due}]:null}
function voTimer(what){what=String(what||"").trim();if(!what||/^(?:study|studying)$/i.test(what))return [{type:"timer_start",category:"Study"}];
  if(coSid(what))return [{type:"timer_start",subject:what}];const c=CATS.find(c=>c.toLowerCase()===what.toLowerCase());return c?[{type:"timer_start",category:c}]:null}
function voOne(t,ai){let m;
  if((m=VO_WATER.exec(t))){const n=voN(m[1]);return n>=1&&n<=20?[{type:"water",cups:n}]:null}
  if((m=VO_UNWATER.exec(t))){const had=(S.water||{})[today()]||0;return [{type:"water_set",cups:Math.max(0,had-voN(/^(?:the|that|my)$/i.test(m[1]||"")?"":m[1]))}]}
  if((m=VO_SLEEP.exec(t))){const b=voTime(m[1],m[2],m[3],true),w=voTime(m[4],m[5],m[6],false);return b&&w?[{type:"sleep",date:calToday(),bed:b,wake:w,quality:3}]:null}
  if(/^(?:stop|end|finish)(?: the| my)?(?: \w+)? (?:timer|studying|session)$/i.test(t))return [{type:"timer_stop"}];
  if((m=/^(?:start|begin)(?: an?| my| the)?(?: (.+?))? timer(?: (?:for|on) (.+))?$/i.exec(t)))return voTimer(m[2]||m[1]);
  if((m=/^(?:start|begin) studying(?: for)?(?: (.+))?$/i.exec(t)))return voTimer(m[1]);
  if((m=/^(?:open|go to|show)(?: me)?(?: my| the)? (.+?)(?: tab| page)?$/i.exec(t)))return coLabel({type:"open",tab:m[1]})?[{type:"open",tab:m[1]}]:null;
  m=/^(?:remind me to|add(?: a)? (?:to[- ]?do|task|reminder)(?: to| for)?|remember to) (.+)$/i.exec(t)||/^(?:add|put) (.+) (?:to|on) (?:my |the )?(?:to[- ]?dos?(?: list)?|list|tasks)$/i.exec(t);
  /* a to-do that holds two things, or a time, is better split up by the AI when there is one */
  if(m)return ai&&/ and |,|\d|\b(?:next|every|before|after)\b/i.test(m[1])?null:voTodo(m[1]);
  return null}
/* ai: true when the AI can take what this can't */
function voLocal(text,ai){const t=voClean(text);if(!t)return null;const one=voOne(t,ai);if(one)return one;
  const parts=t.split(/\s*,\s*(?:and\s+)?|\s+and\s+/i).filter(Boolean);if(parts.length<2)return null;
  const all=parts.map(p=>voOne(voClean(p),ai));return all.every(Boolean)?all.flat():null}
const voIsUndo=t=>/^(?:undo(?: that| it)?|scratch that|take that back)$/i.test(voClean(t));
