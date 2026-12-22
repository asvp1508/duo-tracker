const helperOk=u=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(String(u||"").trim());
function parseICS(txt){const lines=String(txt).replace(/\r\n?/g,"\n").replace(/\n[ \t]/g,"").split("\n"),out=[];let cur=null;
  const un=v=>v.replace(/\\n/gi," ").replace(/\\([,;\\])/g,"$1");
  for(const ln of lines){if(ln==="BEGIN:VEVENT"){cur={};continue}if(ln==="END:VEVENT"){if(cur)out.push(cur);cur=null;continue}if(!cur)continue;
    const i=ln.indexOf(":");if(i<0)continue;const head=ln.slice(0,i),val=ln.slice(i+1),name=head.split(";")[0].toUpperCase();
    if(name==="UID")cur.id=val.trim();else if(name==="SUMMARY")cur.summary=un(val);else if(name==="STATUS")cur.status=val.trim().toLowerCase();
    else if(name==="DTSTART"){const m=val.trim().match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);if(!m)continue;
      if(!m[4])cur.start={date:`${m[1]}-${m[2]}-${m[3]}`};else{const d=m[7]?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6])):new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6]);cur.start={dateTime:d.toISOString()}}}}
  return out.filter(e=>e.id&&e.start)}
let canvasErr="";
async function canvasFetchDirect(){let r;
  try{r=await fetch(S.canvasHelper.trim(),{redirect:"follow",cache:"no-store"})}catch(e){throw {msg:"Blocked: the browser couldn't read your helper's reply. This almost always means the deployment's \"Who has access\" isn't set to Anyone (Google sends a sign-in page instead). It can also be an ad or privacy blocker extension.",code:"blocked"}}
  if(!r.ok)throw {msg:`Your helper answered HTTP ${r.status}${r.status===404?" (that link doesn't exist, re-copy the Web app URL)":r.status>=500?" (the script crashed, check the FEED line)":""}.`,code:"http"};
  const t=await r.text();
  if(t.startsWith("ERR:"))throw {msg:"Helper says: "+t.slice(4).trim(),code:"feed"};
  if(/^\s*<(!doctype|html)/i.test(t)){const title=(t.match(/<title>([^<]{0,80})/i)||[])[1]||"";throw {msg:`Your helper sent a web page instead of your calendar${title?` ("${title.trim()}")`:""}. Usually a Google sign-in or error page, so check access is set to Anyone.`,code:"html"}}
  if(!t.includes("BEGIN:VCALENDAR"))throw {msg:"Your helper answered, but not with a calendar. Check the FEED line has your Canvas Calendar Feed link (ends in .ics).",code:"notics"};
  const min=Date.now()-7*864e5,max=Date.now()+120*864e5;return parseICS(t).filter(e=>{const x=new Date(e.start.date?e.start.date+"T12:00":e.start.dateTime).getTime();return x>=min&&x<=max})}
let canvasCals=null,canvasBusy=false;
async function canvasPick(){try{if(!gTok||Date.now()>gExp)await gConnect();const j=await gCal("/users/me/calendarList?minAccessRole=reader");canvasCals=(j.items||[]).map(c=>({id:c.id,name:c.summaryOverride||c.summary||c.id}));render()}catch(e){toast(e.msg||"Couldn't list your calendars"+(e.code?" ("+e.code+")":""))}}
/* Canvas class -> subject. Matched on the Canvas class name (the [brackets] at the end of each Canvas title), never on words in the assignment title.
   S.canvasMap[class name] = subjectId ("" = no subject) once you pick; until then a careful guess. Items you change by hand keep e.subjHand. */
const canvasCourseOf=title=>{const m=String(title||"").match(/\[([^\]]+)\]\s*$/);return m?m[1].trim().slice(0,120):""};
function canvasOldGuess(title){const course=canvasCourseOf(title).toLowerCase();if(!course)return "";const words=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>1);const cw=words(course);let best="",bs=0;S.subjects.forEach(s=>{const sw=words(s.name),hit=sw.filter(w=>cw.includes(w)).length/Math.max(1,sw.length);if(hit>bs){bs=hit;best=s.id}});return bs>=.5?best:""}
