/* What the coach knows about the app itself: every tab, what's on it and where to find things, so it can point you to
   the right place ("Calendar → Test prep") and explain features. */
const CO_APP=`APP MAP (Duo Tracker). 5 places, on the left on a laptop and at the bottom on a phone: Today (Today, To-do, Calendar, Krishna), Study (Study, Flashcards, Grades, College, Time), Body (Food, Gym, Sleep, Closet), Us (Chat, Duo${DHARMA_ON?", Dharma":""}), Me (Goals, Skills, Reflect, Stats, Money, Movie, Settings). Mic and Camera (barcode, food picture, homework PDF, copy text) are at the top of every screen. Extras are rows you tap open at the bottom of a tab. Me → "Turn features on or off" hides what you don't use. Settings → Layout and home page → Look switches to the older Quest or Classic layout.
DAILY
- Today: the home page: "Your day" list with the next test, your duo, one reminder at a time. The older Quest look shows level, XP, main quest, side quests, a "boss" for the next test, badges, Party (duo), Heads up, Catch up banner for missing sleep/water, day plan by voice, brief, countdowns, burnout.
- To-do: to-dos with due date, subject, Important flag, link to a test/assignment; sorted Overdue / Today / Tomorrow / This week / Later; Scan papers (makes PDFs).
- Calendar: month view, add tests/assignments/other with weight (major/minor/practice), reminders, Edit on every item, All upcoming list, Countdowns, Test prep plans, Canvas sync (helper link or Google Calendar), Google Calendar sync.
- Krishna: this chat, with you.
SCHOOL
- Study: subject timer, Just 5 minutes button (full-screen focus, pause/resume, study methods like Pomodoro, focus sounds, phone-down mode, timelapse filming), "What to study first" ranking, This week by subject, Recent sessions with notes, the Bookshelf, study together with your duo, Time-wasters log, "How long will tonight take?". Add subjects here.
- Flashcards: decks per subject, spaced repetition review (cards come back by box), add cards.
- Grades: courses with weighted categories or total points, assignments, Grade simulator (what-if), what you need on the rest to hit a target. GPA card: weighted and unweighted, by semester, what-if grades, how the school counts AP/Honors.
- College: senior applications view (schools, checklist across schools, essays, recs, financial aid dates, What's due next) or planning view for grades 9–11 (course plan, year by year).
- Time: what you're doing right now (category timer), where your tracked time went, manual time.
BODY
- Food: add food (typed, screenshot or barcode), Edit on a logged food, quick-add, meal combos, repeat yesterday, What can I eat? (usual foods that fit what's left today), water, targets, Last 7 days, check-in reminders.
- Gym: muscle recovery colors, log sets (exercise, weight, reps) and workouts (cardio, yoga, meditation, stretch, sports), This week, Strength progress.
- Sleep: tap "Going to sleep" then "I'm awake" (also on Today at night), or log a night (bed, wake, quality 1–5, morning-of date; can log for your duo), sleep dial, Recent nights, goal, debt, consistency.
TOGETHER
- Duo: head to head scores, study this week, send nudges, (morning) notes, bets, lock-in streak, daily duo question, their day, bucket list, time capsule, Time to talk / free today. Tap their name to see their stuff (never their Reflect).
- Chat: messages with your duo, replies, photos, voice notes, edit/unsend, clear chat, video calls (Call button: camera, mute, screen share, raise hand, reactions, rejoin), micro goal study lock.
${DHARMA_ON?`- Dharma: one of 18 Gita traits each week (Monday weeks), daily check-in, "call your shot" scoring, chariot game, Sunday debrief, boss, the four pillars.
`:""}`+CO_APP_YOU;
