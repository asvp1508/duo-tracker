const KQ_H=[["focus","Focus"],["speech","Speech"],["crave","Cravings"],["screen","Screens"],["temper","Temper"]];
const KQ_AREAS=["Putting off hard work","Losing my temper","Overthinking results","Phone and scrolling","Comparing myself to others","Skipping the gym","Sleeping too late"];
const KQ_REINS=[["Scrolling in bed","screen"],["Junk food","crave"],["Snapping back","temper"],["Switching tabs mid-work","focus"],["Talking trash","speech"]];
const KQ_S=[[1,"Dropped it"],[2,"Barely"],[3,"Half"],[4,"Mostly"],[5,"Held it"]];
const KQ_G=[["sa","Clear",["Steady","Focused","Calm"]],["ra","Restless",["Wired","Irritated","Anxious"]],["ta","Heavy",["Foggy","Lazy","Drained"]]];
const KQ_PH=[[1,"Taming the horses","Days 1 to 6. Just show up every night and hold your one impulse."],[7,"Steady mind","Days 7 to 12. Pauses count double."],[13,"Kurukshetra finals","Days 13 to 18. Holding the reins counts double."]];
const KQ_BOSS={kama:{n:"Kama",e:"craving and distraction",c:"No social media or games after 9 PM, both of you, all Monday."},krodha:{n:"Krodha",e:"anger and ego",c:"Wait 10 minutes before reacting to anything annoying, all Monday. Use Pause."},moha:{n:"Moha",e:"overthinking and self-doubt",c:"No checking grades or results on Monday. Do the work, report, done."}};
const KQ_CALLS=["Effort or outcome? Reframe it in one line.","What's the next rep, right now?","What would Krishna tell you about this?"];
/* coach-voice lines, one per season day; also shown after a rough night */
const KQ_DROPS=[
["2.47","You're mad at the scoreboard, not the play. Own the effort and run the next rep."],
["2.3","This isn't you. Shake it off and stand up, the day isn't over."],
["6.5","Nobody's coming to lift you. Good news: you're strong enough to do it yourself."],
["2.14","Bad days come and go like weather. Don't make a decision in the rain."],
["2.40","No real effort is ever wasted. Even a little today still counts."],
["6.26","Your mind wandered. Fine. Bring it back, and again, and again. That's the whole drill."],
["2.48","Win or lose, same face. Steady is a skill, and you're training it right now."],
["2.63","Anger fogs the playbook. Pause first, then play."],
["2.67","Your senses grab the wheel the second you stop holding it. Hands back on the reins."],
["3.35","Their path isn't your path. Run your own race, even if it's messy."],
["6.35","Yes, your mind is restless. Practice and letting go still work on it. Keep going."],
["18.48","Every job has smoke on it. Don't quit your own work because it isn't perfect."],
["6.17","Eat right, sleep right, work right. Balance beats hype every time."],
["2.38","Treat the win and the loss the same, then go play. That's how you play free."],
["5.10","Do the work and let it go. Like water off a lotus leaf, the result doesn't have to stick."],
["6.6","Your mind is either your best teammate or your worst opponent. Today, you pick."],
["4.42","Cut the doubt and get up. You already know what to do."],
["11.33","The battle's already decided by the work you put in. Be the instrument. Go."]];
