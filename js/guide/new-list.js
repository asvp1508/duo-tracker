/* ---------- new features guide: the list (Dec 24) ----------
   [key, tab, name, what it does and how to try it, where it is on that tab, the action "Try it" runs (if it can start by itself)].
   The keys are saved once you've seen a feature, so don't rename them. */
const NF_LIST=[["Study",[
  ["five","study","Just 5 minutes","Can't start? Duo picks one small step and you only owe it 5 minutes.",".j5card"],
  ["lapse","study","Study timelapse","Film yourself studying and get the whole session back as a clip of 15 seconds or less.",".lpcard"],
  ["math","study","See the math","Type any equation and it becomes a 3D shape you can spin, stretch and slice.",".m3card","m3Open"],
  ["desk","study","Desk mode","Prop your phone up while you study. It shows a clock, your next task, your timer and your water.",".deskrow","desk"],
  ["scan","study","Scan papers","Snap your homework pages and get one clean PDF to turn in.",".scncard:has([data-act=scan])","scan"],
  ["copy","study","Copy text off anything","Point your camera at a book, slide or whiteboard and copy the words.",".scncard:has([data-act=copytext])","copytext"],
  ["head","study","Head control","Hands full? Tilt your head to scroll, and nod to flip a flashcard.",".nodcard"]]],
["Every day",[
  ["voice","today","Talk to Duo","Tap the round mic and say what you did, like \"I slept at 11 and woke up at 7\". Duo logs it.","#voBtn","voOpen"],
  ["plan","today","Plan my day","Say what you need to get done and Duo turns it into a plan with times.",".dpask,.dpcard","dpTalk"],
  ["ask","today","Ask Duo","Ask about anything you've logged, like \"When did I last sleep 8 hours?\"",".askrow","ask"],
  ["jarvis","today","Talk with Duo","A real back and forth out loud. Duo tells you about your day and you just answer.",".jvcard","jvOpen"],
  ["promise","todo","Promises","Text \"I'll do it tomorrow\" in Chat and Duo offers to hold you to it. They're kept here.",".prcard"],
  ["sunday","todo","Sunday reset","Five short steps that clear old to-dos and set up your week.",".sunrow","sunOpen"],
  ["swap","goals","Screen time swap","Set a scrolling limit. Every minute you stay under it goes toward a goal you pick.",".sccard"]]],
["Body",[
  ["barcode","food","Barcode scanner","Scan the barcode on a package and Duo fills in the calories.",":has(>[data-act=bcScan]),[data-act=bcScan]","bcScan"],
  ["recover","gym","Muscle recovery","The figure shows which muscles are rested and which need another day.",".rccard"],
  ["nextset","gym","Next set","Type an exercise you've logged before and Duo suggests the weight and reps.","[data-form=set]"],
  ["spotter","gym","AI spotter","Prop up your phone and lift. It counts your reps out loud and tells you when your form slips.",".spcard"],
  ["brain","sleep","Brain check","A 30-second reaction game that shows how sharp you are after the night you had.",".brccard","brcOpen"],
  ["closet","closet","Closet","Add photos of your clothes, then swipe through outfits that fit the weather. Only you can see it.","#main>.card"]]],
["Just for you",[
  ["worry","reflect","Worry box","Write a worry down and lock it away. Later you check if it actually happened.",".worrybox"],
  ["letter","reflect","Letters to future me","Write to yourself and pick the day it opens. No peeking early.",".futureletters","flNew"],
  ["line","reflect","The year in one line","One sentence a day turns into a book of your year.",".ylcard"],
  ["second","movie","One second a day","Film one second every day and watch it back as a movie of your year.",".sechero","secFilm"]]],
["Looking back",[
  ["trailer","stats","Your trailer","Your month as a 30-second video, with your numbers and best moments.",".trban"],
  ["ghost","stats","Race your past self","A ghost of an earlier week or month races you on study, gym and sleep.",".grace"],
  ["sand","time","Your day in sand","Your day as an hourglass, with a color for everything you spent time on.",".hg-card","sand"]]],
["Fun and settings",[
  ["air","chat","Draw in the air","Draw glowing 3D shapes with your finger or your hand, then send them to your duo.","[data-act=airOpen]","airOpen"],
  ["hands","settings","Control Duo","Use the app with your hands in the air. Works best on a laptop.",".hgcard"],
  ["photo","settings","Theme from a photo","Pick a photo and Duo makes a theme out of its colors.",":has(>[data-act=ptPick]),[data-act=ptPick]","ptPick"],
  ["face","settings","Face ID or fingerprint","Open Duo without typing your passcode. You turn it on once on each device.",".faceset"]]]];
const NF_ALL=NF_LIST.flatMap(g=>g[1]);
