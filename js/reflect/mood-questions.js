/* ---------- reflection questions that follow your mood (2026-12-24) ----------
   Same two boxes as always (went = today, change = tomorrow), only the wording changes with the mood you pick. Nothing extra is
   saved. Entries from before this keep the old questions, since those are the ones they answered. */
const RQ_FROM="2026-12-24";
const RQ_BASE={went:["How did the day go?","What happened, what felt good, what didn't"],change:["One thing to do differently tomorrow","Keep it small"],text:["Anything else on your mind","Write freely"]};
const RQ_MEH={went:["What was outside your control today?","The stuff you can let go of"],change:["What's one thing you can fix tomorrow?","Just one, keep it small"]};
const RQ_MOOD={
  1:{went:["What made today rough?","Get it all out. Nobody else sees this"],change:["What would make tomorrow a little easier?","Something kind and small counts"]},
  2:RQ_MEH,3:RQ_MEH,
  4:{went:["What went well today?","Big or small"],change:["What would make tomorrow even better?","Keep it small"]},
  5:{went:["What made today peak?","Who, what, where"],change:["How can you repeat it tomorrow?","The part you can control"]}};
const rfQs=(d,mood)=>({...RQ_BASE,...(d>=RQ_FROM&&RQ_MOOD[mood]||{})});
