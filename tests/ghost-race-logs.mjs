/* Shared by the ghost race tests: short ways to write a log, and the race the page works out */
export const st = (a, b) => ({ id: "t" + a, cat: "Study", subjectId: "s1", start: a, end: b });
export const night = (date, bed, wake) => ({ id: "z" + date, date, bed, wake, q: 3 }), set = date => ({ id: "g" + date, date, ex: "Squat", w: 50, reps: 5 });
export const lanes = page => page.evaluate(() => { const L = grLap(S); return { L, R: grLanes(S, L) }; });
