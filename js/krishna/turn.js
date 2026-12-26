/* ---------- Krishna: one turn ----------
   KR_NOW is the last thing the AI reads before it answers, because the long data in between makes it forget to keep it short. */
const KR_NOW="\n\nNOW ANSWER THEIR LAST MESSAGE as Krishna, their friend, in one to three short sentences, one thought only, then let them speak. No list, no lecture, no verse unless it truly belongs in this turn. The only exceptions: they asked for something long (a plan, recap, quiz, flashcards, story or explanation), or they sound unsafe, and then CARE comes first.";
/* what he said before, as the AI sees it. His first replies (k 1) were speeches: only the start goes along, so he doesn't copy them. */
const krPast=m=>m.k===1&&m.t.length>240?m.t.slice(0,240).replace(/\s+\S*$/,"")+"…":m.t;
