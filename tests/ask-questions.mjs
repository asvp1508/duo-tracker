/* Questions for the Ask Duo test, with the right answers for the logs in ask-seed.mjs. */
/* question, what the answer must say, and (optional) what it says it understood */
export const QS = [
  ["When did I last sleep 8 hours?", "Sat, Dec 19 (5 days ago)", "8h 00m or more"],
  ["When was the last night I slept over 9 hours?", "Not in your logs"],
  ["How much did I study for calc last week?", "3h 30m", "AP Calculus BC · last week"],
  ["how much did i study for apush this month", "1h 30m", "AP US History"],
  ["How many nights did I sleep less than 6 hours and 30 minutes this month?", "3 nights", "under 6h 30m"],
  ["how many nights did I sleep under six and a half hours", "3 nights"],
  ["how many times did I go to bed after midnight this month", "3 nights", "after 12 AM"],
  ["what time did I go to bed last night", "11:40 PM"],
  ["What's my average bedtime?", "11:44 PM"],
  ["did I hit my sleep goal last night", "No, 6h 40m"],
  ["Did I study more this week than last week?", "1h 00m less"],
  ["did i sleep more last week than this week", "42m more on average"],
  ["what was my worst night of sleep this month", "5h 00m", "this month"],
  ["which subject did I study the most this month", "AP Calculus BC"],
  ["what's my bench pr", "145 lb × 5"], ["when did I last train legs", "Tue, Dec 22 (2 days ago)"],
  ["how many days did I hit my protein goal this month", "1 day"],
  ["when did I last eat pizza", "Wed, Dec 23 (yesterday)"], ["how many miles did I run", "3.1 mi"],
  ["how much did I spend on food in december", "$12.50"], ["how much money did I earn this month", "$50"],
  ["when is my next calc test", "Fri, Jan 8, 2027 (in 15 days)"], ["how many days until dbq", "12 days"],
  ["what's overdue on my to-dos", "1 to-do"], ["what's my guitar streak", "3 days"],
  ["how close am I to my books goal", "25%"], ["how much did I study in november", "Nothing logged"],
];
/* the logs can't settle these, so they go to the Coach */
export const CANT = ["why am I so tired", "how much does Dhiya study", "do I study more when I sleep 8 hours", "how many days did I skip the gym", "what did I get on my last calc test", "how much did I weigh last week"];
