/* ---------- Dharma: "Chariot", the co-op character game ----------
   18-day seasons (the 18 days of Kurukshetra, the 18 chapters). Inside a season, a weekly loop: Sunday you name your
   battlefield, Monday your duo (your Charioteer) gives you one rule from one of the four pillars, every night a 2-tap
   check-in, Sunday a debrief and a boss (Kama, Krodha or Moha) you beat together on Monday.
   The chariot is the picture: 5 horses (Focus, Speech, Cravings, Screens, Temper). Your reins impulse rides one horse.
   Hold it and it runs calm; slip (and own it) and it goes wild until you hold again or your duo steadies it.
   Extras: a daily effort bet your duo verifies, and "Pull the reins" invitations (no clock, silence costs nothing).
   Lives in S.kq (shared with your duo like the rest of S; private thoughts belong in Reflect):
   S.kq={wk:{<monday>:{area,reins,horse,give:{p,rule,at},self:{p,rule,at},deb:{f,held,at}}}, n:{<day>:{s,g,h,line,at}},
     pz:{<day>:n}, pause:{start}, bet:{<day>:{t,done}}, ver:{<their day>:at}, calls:[{id,to,q,at}], ans:{<callId>:{line,at}},
     steady:{<their day>:at}, boss:{<monday>:at}, nudged:{<uid>:<their last report day>}, skip:<day>}
   Rules underneath the game: honesty never costs points (a 1-5 never changes them, a slip owned scores 0, never minus,
   nothing ever subtracts, only a night you don't report breaks a streak); nobody's slip or silence costs the other
   anything; your only scoreboard is your own last week. Separate from study/to-do points on purpose. */
const KQ_P={
 nk:{n:"Nishkama Karma",s:"Action, not results",v:["2.47","You have a right to your work, but never to its fruits."],how:"You score for doing and reporting, never for how it turned out. Your 1 to 5 never changes your points, and grades never count.",ex:["Start the hardest thing first, 25 minutes, before anything else","No checking grades this week. Just do the work.","Two focused hours a day. The result isn't your business."]},
 st:{n:"Sthitaprajna",s:"A steady mind",v:["2.56","One whose mind is not shaken by sorrow, who does not crave pleasure, free of fear and anger, is called a sage of steady mind."],how:"When something sets you off, hit Pause and wait 10 minutes before you react. Each pause scores, up to 3 a day.",ex:["When something sets you off, hit Pause and wait 10 minutes before replying","No arguing over text. Talk in person or wait till morning.","One slow breath before answering anyone who annoys you"]},
 in:{n:"Indriya Nigraha",s:"Hold the reins",v:["2.67","When the mind runs after the wandering senses, it carries away judgment, as the wind carries a boat off course."],how:"One impulse you hold back every day, riding one of the five horses. Held: +5 times your streak. Slipped and owned it: 0, never minus, and your streak lives.",ex:["Phone out of the bedroom after 11 PM","No YouTube or games until homework is done","No junk food after dinner"]},
 sw:{n:"Swadharma",s:"Your own path",v:["3.35","Better your own path done imperfectly than another's path done well."],how:"Your only scoreboard is you, last week. This tab never ranks you against your duo.",ex:["Beat your own study hours from last week, nobody else's","No checking anyone's grades, stories or rankings this week","Make your own plan, not the one your friends picked"]}};
