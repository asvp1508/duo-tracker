/* ---------- muscle recovery (2026-12-24): which muscles each exercise and activity works ----------
   A main muscle counts a whole set, a helper counts half. The first rule that matches the name wins, so the
   narrow ones come first ("leg curl" before "curl"). A name no rule knows falls back to the body part it was logged under. */
const RC_M={neck:"Neck",chest:"Chest",back:"Back",shoulders:"Shoulders",biceps:"Biceps",triceps:"Triceps",core:"Core",glutes:"Glutes",quads:"Quads",hams:"Hamstrings",calves:"Calves"};
const RC_PART={Chest:["chest"],Back:["back"],Shoulders:["shoulders"],Neck:["neck"],Arms:["biceps","triceps"],Legs:["quads","hams","calves"],Glutes:["glutes"],Core:["core"],"Full body":["quads","glutes","back","shoulders"]};
/* "behind the neck press" is a shoulder press */
const RC_NECK=/^(?!.*behind).*\bneck\b|chin tuck/;
const RC_EX=[
  [RC_NECK,"neck",""],
  [/tricep|skull|push-?down|close.?grip/,"triceps",""],
  [/leg curl|hamstring|\brdl\b|romanian|stiff.?leg|good morning|nordic/,"hams","glutes"],
  [/calf|calves/,"calves",""],
  [/(leg|knee) raise|plank|crunch|sit-?up|twist|\babs?\b|\bcore\b|hollow/,"core",""],
  [/face pull|rear delt|reverse fly/,"shoulders","back"],
  [/overhead|\bohp\b|arnold|military|shoulder press/,"shoulders","triceps"],
  [/(lateral|side|front) raise|delt|shoulder|upright row/,"shoulders",""],
  [/thruster|clean|snatch/,"quads glutes shoulders","back"],
  [/swing/,"glutes hams","back"],
  [/burpee/,"quads chest","shoulders core"],
  [/hip thrust|glute|kickback|bridge/,"glutes","hams"],
  [/deadlift/,"back glutes hams","quads"],
  [/squat|lunge|leg press|step-?up/,"quads glutes","hams"],
  [/leg ext|\bquads?\b/,"quads",""],
  [/shrug|back ext/,"back",""],
  [/pull-?up|chin-?up|pull-?down|\brows?\b|\blats?\b/,"back","biceps"],
  [/curl|bicep/,"biceps",""],
  [/\bfl(y|ye|yes|ies)\b|\bpecs?\b|crossover/,"chest",""],
  [/bench|chest|push-?up|\bdips?\b|incline|dumbbell press/,"chest","triceps shoulders"]
].map(([re,main,help])=>[re,main.split(" "),help?help.split(" "):[]]);
/* cardio and sports that tire muscles out; walking, yoga, stretching and meditation don't count */
const RC_MOVE={Run:"quads hams calves",Bike:"quads glutes",Swim:"back shoulders",Row:"back quads",Elliptical:"quads glutes",Stairs:"quads glutes calves",HIIT:"quads glutes core","Jump rope":"calves",
  Basketball:"quads calves",Soccer:"quads hams calves",Tennis:"shoulders quads calves",Badminton:"shoulders quads calves",Cricket:"shoulders quads",Volleyball:"shoulders quads calves",Climbing:"back biceps",Dance:"quads calves","Martial arts":"quads shoulders core"};
/* one logged set: [main muscles, helpers] */
function rcExMuscles(s){const n=String(s.ex||"").toLowerCase(),r=RC_EX.find(r=>r[0].test(n));return r?[r[1],r[2]]:[RC_PART[partOf(s)]||[],[]]}
