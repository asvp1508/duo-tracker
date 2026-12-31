/* Clean layout: which cards fold into rows at the bottom of each tab. The first list is
   for every screen, so only the extras fold. [row label, which cards], matched like there: on the
   card's class names plus title. The entry without a pattern is what stays open. */
const LY_PDF=["PDF report",/PDF report/];
const LY_WIDE={
  study:[["Study"],["Study tools",/lpcard|scncard|deskrow/],["History",/by subject|Recent sessions/],LY_PDF],
  todo:[["To-dos"],["Scan and copy",/scncard/],LY_PDF],
  calendar:[["Calendar"],["Countdowns",/cdcard/],["Canvas and Google Calendar",/Canvas|Google Calendar/],LY_PDF],
  food:[["Log"],["Last 7 days",/Last 7 days/],["Meal and water reminders",/Check-ins/],LY_PDF],
  gym:[["Log"],["AI spotter",/spcard/],["Progress",/Strength progress/],LY_PDF],
  sleep:[["Log"],["Sleep debt",/sdebt/],["All nights",/Recent nights/],LY_PDF],
  time:[["Time"],["Last 7 days",/Last 7 days/],LY_PDF],
  skills:[["Skills"],LY_PDF],
  money:[["Money"],LY_PDF],
  dharma:[["Today"],["The 18 traits",/kqpathc|kqpil/],["The week",/kqdeb|kqmine|kqduo/],["Verse of the day",/gita/],LY_PDF],
  duo:[["Us"],["Send something",/care-send|a nudge/],["Their day",/'s day/],["Bucket list and time capsule",/bucket|capsule|\bcaps\b/]],
  reflect:[["Write"],["Letters to future me",/futureletters/],["Past entries",/Last two weeks|Past entries/],LY_PDF],
  stats:[["Overview"],["Charts",/stcard|Where your tracked/],["Habits and burnout",/Skill streaks|Goals|Time-wasters|burncard|Burnout/],LY_PDF]};
/* on a phone these fold too, ahead of the ones above; a tab in neither list uses the phone's sections */
const LY_PHONE={
  study:[["Bookshelf",/shelfcard/]],calendar:[["All upcoming",/All upcoming/],["Test prep",/plancard/]],gym:[["Recovery",/rccard/],["This week",/This week/]],
  sleep:[["This week",/This week/]],duo:[["Scores and bets",/lkcard|Head to head|Study this week|betcard|betdone/],["Time to talk",/free today|Time to talk/]],dharma:[["This week's trait",/kqtr|kqboss/]]};
/* Settings: every part is a row, on a phone and a laptop */
const LY_SETTINGS=[["Looks",/lw-picker/],["Theme",/ Theme|Seasons/],["Layout and home page",/card wide Look|Home page|Display|Study focus/],["You and your day"],["Passcode",/passcode/i],["Alerts",/Sounds and alerts|Notifications|card Chat|Micro goals|card Calls/],["Backups and data",/Backups|Moving to|New Google|Old accounts|Recently deleted|Storage|Export|rpcard/],["Help",/Report a problem|Help/]];
const LY_LABEL={Theme:"Theme",Alerts:"Sounds, alerts and calls"};
