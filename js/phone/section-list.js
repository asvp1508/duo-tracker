/* Phone sections: on a phone each long tab is split into a few sections with a row of buttons on top, so you see one
   short page at a time. This is only the list: [button label, which cards belong there]. Cards are matched on their class
   names plus title. The section without a pattern (or the first one) gets every card nothing else claims, so a new card
   always shows up somewhere. js/phone/sections.js does the work. */
const PHONE=matchMedia("(max-width:700px)");
const PH_SECTIONS={
  today:[["Today"],["Coming up",/q-boss|\bremind\b|cdcard/],["Duo",/^card Party|dqcard|betcard|betdone|brduo|free today|Time to talk/],["More",/sectoday|askrow|dpask|j5|q-badges|gita|Bhagavad|wrapban|last backup|Shortcuts|This week/i]],
  study:[["Study"],["Bookshelf",/shelfcard/],["Scan",/scncard/],["History",/by subject|Recent sessions|rpcard/]],
  todo:[["To-dos"],["Promises",/prcard/]],
  calendar:[["Calendar"],["Upcoming",/All upcoming|cdcard/],["Test prep",/Test prep|plancard/],["Sync",/Canvas|Google Calendar|rpcard/]],
  food:[["Log"],["Week",/Last 7 days|rpcard/],["Reminders",/Check-ins/]],
  gym:[["Log"],["Recovery",/rccard/],["Progress",/This week|Strength progress|rpcard/]],
  sleep:[["Log"],["This week",/This week|Sleep debt/],["All nights",/Recent nights|rpcard/]],
  duo:[["Us"],["Scores",/Head to head|Study this week|betcard|betdone/],["Send",/dqcard|care-send|a nudge/],["Their day",/'s day/],["Together",/bucket list|capsule|cap-|free today|Time to talk/]],
  dharma:[["Today"],["The trait",/kqtr|kqboss/],["18 traits",/kqpathc|kqpil/],["Week",/kqdeb|kqmine|kqduo|rpcard/]],
  reflect:[["Write"],["Worries",/worrybox/],["Letters",/futureletters/],["One line",/ylcard/],["Past",/Last two weeks|Past entries|rpcard/]],
  stats:[["Overview"],["Charts",/stcard|Where your tracked/],["Habits",/Skill streaks|Goals|Time-wasters|burncard|Burnout/]],
  grades:[["Classes"],["GPA",/gpacard/]],
  college:[["Schools"],["Checklist",/Checklist|due next|aid dates/],["Essays",/Essays|Recommendation/]],
  settings:[["Theme",/ Theme|Seasons/],["Look",/card wide Look|Home page|Display|Study focus/],["You"],["Alerts",/Sounds and alerts|Notifications|card Chat|Micro goals|card Calls/],["Data",/Backups|Moving to|New Google|Old accounts|Recently deleted|Storage|Export|Report a problem|rpcard/]]};
