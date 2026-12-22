/* Made-up months of logs and lanterns for the Wonders tests and pictures. */
const pad = n => String(n).padStart(2, "0");
export const dayAgo = i => { const d = new Date(Date.now() - 3 * 36e5); d.setDate(d.getDate() - i); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
const LINES = ["Bench finally felt easy", "Mom laughed so hard at dinner", "Sunset on the drive home", "Got through the whole chapter", "First snow of the year", "Slept eight hours", "Chai with Dad on the porch"];
export function wonderSeed(nights = 70) {
  const lanterns = [], days = {}, sleep = [], food = [], time = [];
  for (let i = 1; i < nights; i++) if (i % 7 !== 5 && i % 11 !== 3) lanterns.push({ id: "l" + i, d: dayAgo(i), x: LINES[i % LINES.length], at: 1, sh: false });
  for (let i = 0; i < nights; i++) if (i % 3) {
    days[dayAgo(i)] = true; sleep.push({ id: "z" + i, date: dayAgo(i), bed: "23:00", wake: "07:00" }); food.push({ id: "f" + i, date: dayAgo(i), name: "Eggs", kcal: 200 });
    const s = Date.now() - i * 864e5 - 6 * 36e5; time.push({ id: "t" + i, cat: "Study", start: s, end: s + 36e5 });
  }
  return {
    mine: { skills: [{ id: "k1", name: "Read", days }], sleep, food, time },
    theirs: { lanterns: [{ id: "b1", d: dayAgo(1), x: "You called.", at: 1 }], sleep: sleep.slice(0, 20) },
    extra: { "people/uMe/private/lanterns": { json: JSON.stringify(lanterns), updated: 1 } },
  };
}
