/* ---------- The 18 traits: one per season day ----------
   Content is split in two so a different lens can be dropped in later without touching the situations:
   KQ_TR is lens-neutral: the trait, a daily practice, the nightly question, and real situations with three honest options.
   KQ_LENS.<lens> is how one tradition reads it: its word for the trait, a source line, a one-line take, and for each
   situation which option it leans to (b, default 0) and why. Another lens (another faith, or a secular one) is just
   another object with the same keys; nothing else in the game reads Krishna-specific text. */
const KQ_TR=[
 {id:"fear",n:"Fearlessness",do:"Do one thing today you've been avoiding because it scares you.",ask:"Did you face something you were scared of?",sits:[
  ["You have a question in class but nobody else is asking anything.",["Ask it out loud","Google it later","Whisper it to the friend next to you"]],
  ["There's a tryout you want, but you might not make it.",["Sign up anyway","Wait till next year when you're better","Tell people you're not that into it"]],
  ["A friend is getting roasted in the group chat and it's going too far.",["Say “ok that's enough”","Stay quiet, not your fight","DM your friend privately later"]],
  ["You have to tell your parents you failed a test.",["Tell them tonight, straight","Wait and hope they don't check","Tell them, but blame the teacher"]],
  ["Someone new at lunch seems cool and you want to talk to them.",["Go say hi","Wait for them to talk first","Overthink it until lunch ends"]],
  ["Your coach made a call you think is unfair to you.",["Ask calmly to talk after practice","Complain to teammates","Say nothing and resent it"]]]},
 {id:"truth",n:"Truthfulness",do:"No small lies today, not even the easy “almost there” ones.",ask:"Did you stay fully honest?",sits:[
  ["Your teacher asks who hasn't turned in the homework. You didn't, and nobody would know.",["Raise your hand","Say you left it at home","Stay quiet"]],
  ["A friend asks if you liked their song. Honestly, it wasn't great.",["Say what you actually liked, plus one thing to try","“It's amazing!”","“Not really my thing”"]],
  ["You could copy answers off a shared doc for a graded assignment. Everyone's doing it.",["Do it yourself","Copy, then change the wording","Copy it, everyone is"]],
  ["Your parents ask where you were. It was somewhere fine, but they wouldn't love it.",["Tell them the truth and why","Say “at a friend's house”","Change the subject"]],
  ["You said you'd be there at 5. It's 5:10 and you're just leaving.",["Text “running 15 late, sorry”","Text “almost there!”","Don't text, just show up"]],
  ["Your teacher graded you a few points higher than you earned, by mistake.",["Tell the teacher","Keep it, their mistake","Keep it and hope nobody notices"]]]}];
