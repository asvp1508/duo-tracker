/* ---------- stats (work for you or your buddy) ---------- */
const subjOf=(X,id)=>X.subjects.find(s=>s.id===id);
const subj=id=>subjOf(S,id);
const WT={major:"Major",minor:"Minor",practice:"Practice"};
const hasW=e=>e.type==="assignment"||e.type==="test";
function guessW(title,type){const t=String(title||"").toLowerCase();if(/\b(practice|homework|hw|worksheet|warm[- ]?up|classwork|cw|bell ?ringer|exit ticket|do now|drill|reading|notes|daily)\b/.test(t))return "practice";if(/\b(test|exam|midterm|final|project|essay|lab report|presentation|paper|summative|unit test)\b/.test(t))return "major";if(/\b(quiz|lab|formative|check)\b/.test(t))return "minor";return type==="test"?"major":"minor"}
const wOf=e=>hasW(e)?(WT[e.w]?e.w:guessW(e.title,e.type)):"";
function wPick(e){const w=wOf(e);if(!w)return `<span class="tag ${esc(e.type)}">${esc(e.type)}</span>`;return peek?`<span class="tag wsel w-${w}">${WT[w]}</span>`:`<select class="wsel w-${w}" data-w="${esc(e.id)}" aria-label="Major, minor or practice">${Object.entries(WT).map(([k,l])=>`<option value="${k}"${k===w?" selected":""}>${l}</option>`).join("")}</select>`}
const subjOpts=(sel,none)=>(none?`<option value="">${none}</option>`:"")+S.subjects.map(s=>`<option value="${esc(s.id)}"${s.id===sel?" selected":""}>${esc(s.name)}</option>`).join("");
const entryMs=e=>(e.end||Date.now())-e.start;
function timeIn(X,days,filter){const w=win(X,days),from=dayBegin(w.a,X),to=dayBegin(addDays(w.b,1),X);return X.time.concat(X.timer?[X.timer]:[]).filter(e=>e.start>=from&&e.start<to&&(!filter||filter(e))).reduce((a,e)=>a+entryMs(e),0)}
const studyMs=(X,d)=>timeIn(X,d,e=>e.cat==="Study");
/* Gym: strength sets live in X.sets (monthly parts); everything else (cardio, yoga, meditation, stretching, sports) in X.moves {id,date,kind,type,min,dist,int} */
const MOVES={cardio:{l:"Cardio",ic:"🏃",types:["Run","Walk","Bike","Swim","Row","Elliptical","Stairs","HIIT","Jump rope"]},yoga:{l:"Yoga",ic:"🧘",types:["Vinyasa","Hatha","Power","Yin","Sun salutations"]},meditate:{l:"Meditation",ic:"🪷",types:["Breathing","Guided","Silent","Japa / mantra","Body scan"]},stretch:{l:"Stretch & mobility",ic:"🤸",types:["Full body","Hips","Hamstrings","Shoulders","Back","Foam rolling"]},sport:{l:"Sports",ic:"🏀",types:["Basketball","Soccer","Tennis","Badminton","Cricket","Volleyball","Climbing","Dance","Martial arts"]}};
const PARTS={Chest:["Bench press","Incline bench press","Dumbbell press","Push-ups","Chest fly","Dips"],Back:["Deadlift","Pull-ups","Lat pulldown","Barbell row","Seated cable row","Face pulls"],Shoulders:["Overhead press","Lateral raise","Arnold press","Rear delt fly","Shrugs"],Neck:["Neck curl","Neck extension","Side neck raise","Neck harness","Chin tucks"],Arms:["Bicep curl","Hammer curl","Tricep pushdown","Skull crushers","Preacher curl"],Legs:["Squat","Leg press","Lunges","Leg extension","Leg curl","Romanian deadlift","Calf raise"],Glutes:["Hip thrust","Glute bridge","Bulgarian split squat","Cable kickback"],Core:["Plank","Crunches","Hanging leg raise","Russian twist","Ab wheel"],"Full body":["Power clean","Kettlebell swing","Burpees","Thrusters"]};
function partOf(x){if(x.part&&PARTS[x.part])return x.part;const n=String(x.ex||"").toLowerCase(),p=exPart(n);if(p)return p;
  return RC_NECK.test(n)?"Neck":/bench|chest|pec|push-?up|fly|dip/.test(n)?"Chest":/row|pull|lat|deadlift|chin|back/.test(n)?"Back":/press|raise|delt|shoulder|shrug|ohp/.test(n)?"Shoulders":/curl|tricep|bicep|skull|arm/.test(n)?"Arms":/glute|hip thrust|kickback|bridge/.test(n)?"Glutes":/squat|leg|lunge|calf|quad|hamstring|rdl/.test(n)?"Legs":/plank|crunch|ab|core|twist|sit-?up/.test(n)?"Core":/clean|snatch|burpee|thruster|swing/.test(n)?"Full body":""}
const movesOf=X=>Array.isArray(X.moves)?X.moves:[];
const gymDays=(X,d)=>{const w=win(X,d);return new Set(X.sets.filter(s=>inWin(s.date,w)).map(s=>s.date).concat(movesOf(X).filter(m=>m.kind!=="meditate"&&inWin(m.date,w)).map(m=>m.date))).size};
const sleepHrs=e=>{let a=e.bed.split(":").map(Number),b=e.wake.split(":").map(Number);let m=(b[0]*60+b[1])-(a[0]*60+a[1]);if(m<=0)m+=1440;return Math.max(0,m-(+e.gap||0))/60};
const sleepAvg=(X,d)=>{const w=win(X,d),s=X.sleep.filter(e=>inWin(e.date,w));return s.length?s.reduce((a,e)=>a+sleepHrs(e),0)/s.length:0};
const skillChecks=(X,d)=>{const w=win(X,d);return X.skills.reduce((a,s)=>a+Object.keys(s.days).filter(k=>inWin(k,w)).length,0)};
const todosDone=(X,d)=>{const w=win(X,d);return X.todos.filter(t=>t.done&&t.doneOn&&inWin(t.doneOn,w)).length};
