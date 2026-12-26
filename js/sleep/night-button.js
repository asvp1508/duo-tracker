/* ---------- "Going to sleep" and "I'm awake" (Dec 25) ----------
   S.abed = when you tapped Going to sleep (ms), 0 when you're up. It syncs, so you can tap on your phone and finish on your laptop.
   "I'm awake" saves a normal night under the day you woke up. Going back to bed within 3 hours joins the two:
   gap = minutes you were up in between, which sleepHrs() takes off. */
const SN_MIN=20,SN_LONG=14,SN_BACK=180;
const snHM=ms=>{const d=new Date(ms);return pad(d.getHours())+":"+pad(d.getMinutes())};
const snAt=(day,hm)=>{const[h,m]=hm.split(":").map(Number),d=parseD(day);d.setHours(h,m,0,0);return d.getTime()};
const snNight=()=>S.sleep.find(e=>e.date===calToday());
/* logged by hand or by voice instead: the open night is over */
function snClear(d,done){if(S.abed&&(done||(d===calToday()&&Date.now()-S.abed>3*36e5)))S.abed=0}
/* the typed bedtime is the one closest to when you tapped */
function snBed(hm){const now=Date.now(),day=dk(new Date(S.abed));
  return [-1,0,1].map(n=>snAt(addDays(day,n),hm)).filter(t=>t<=now).sort((a,b)=>Math.abs(a-S.abed)-Math.abs(b-S.abed))[0]}
/* the first time the clock showed this after going to bed */
function snWake(bed,hm){const day=dk(new Date(bed)),t=snAt(day,hm);return t>bed?t:snAt(addDays(day,1),hm)}
function snSave(bed,wake){const date=dk(new Date(wake)),e=S.sleep.find(x=>x.date===date),f={date,bed:snHM(bed),wake:snHM(wake),q:3,abed:1};
  if(wake-bed<SN_MIN*6e4)return change(()=>{S.abed=0},"That was under "+SN_MIN+" minutes, so no night was saved");
  if(e){const up=Math.round((bed-snAt(date,e.wake))/6e4);
    if(up>=0&&up<=SN_BACK)Object.assign(f,{bed:e.bed,q:e.q,gap:up+(+e.gap||0)});
    else if(up>SN_BACK&&sleepHrs(e)>=sleepHrs(f))return change(()=>{S.abed=0},"Kept your longer sleep from earlier that day")}
  ui.snDone=date;FORMS.sleep(f)}
const snTimes=(open,wake)=>`<form autocomplete="off" data-form="snTimes" class="sntimes"><div class="row"><label class="grow">Went to bed<br><input type="time" name="bed" value="${snHM(S.abed)}" required></label><label class="grow">Woke up<br><input type="time" name="wake" value="${wake}"${open?" required":""}></label></div>${open?"":'<p class="mute">Leave "Woke up" empty if you only want to fix your bedtime.</p>'}<button${open?' class="go"':""}>Save</button></form>`;
/* where: "today" or "sleep". On Today, Going to sleep shows from 9 PM until 5 AM; the Sleep tab always has it. */
function snCard(where){if(peek)return "";const h=new Date().getHours(),box=(t,p,x,c="")=>`<section class="card wide sncard${c}"><h2>${t}</h2><p class="mute">${p}</p>${x}</section>`;
  if(S.abed){const hrs=(Date.now()-S.abed)/36e5,at=esc(clock12(snHM(S.abed))),no=`<button class="linkb" data-act="snCancel">${hrs<3?"Not sleeping yet":"Don't save this night"}</button>`;
    if(hrs>=SN_LONG)return box("When did you wake up?",`You went to bed at ${at} on ${esc(niceDate(dk(new Date(S.abed))))} and didn't tap "I'm awake".`,snTimes(true,"")+no);
    return box(hrs<3?"🌙 Good night":"☀️ Good morning",`Went to bed at ${at}. Tap this when you wake up.`,`<button class="go snbig" data-act="snWake">I'm awake</button><details><summary>Fix a time</summary>${snTimes(false,"")}</details>${no}`)}
  const e=ui.snDone&&S.sleep.find(x=>x.date===ui.snDone);
  if(e)return box(`Slept ${fmtDur(sleepHrs(e)*36e5)}`,`${esc(clock12(e.bed))} to ${esc(clock12(e.wake))}. How rested do you feel?`,`<div class="snq" role="group" aria-label="How rested, 1 to 5">${[1,2,3,4,5].map(n=>`<button data-act="snQ" data-id="${n}" aria-label="${n} out of 5">${n}</button>`).join("")}</div><div class="row snends"><span class="mute">1 is wrecked, 5 is great</span><button class="linkb" data-act="editSleep" data-id="${esc(e.id)}">Fix the times</button></div>`);
  if(where==="today"&&!(h>=21||(h<5&&!snNight())))return "";
  return box("🌙 Heading to bed?","Tap this right before you sleep, then \"I'm awake\" when you get up. Duo logs the night.",'<button class="go snbig" data-act="snBed">Going to sleep</button>',where==="today"?" snask":"")}
