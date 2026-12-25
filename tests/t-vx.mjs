/* Dec 20 visual upgrades: year galaxy, celebrations, duo pond, living sky, motion. */
import { openApp, goTab, check } from "./harness.mjs";
const pad = n => String(n).padStart(2, "0"), dk = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const D = i => { const d = new Date(Date.now() - 3 * 36e5); d.setDate(d.getDate() + i); return dk(d); };
export default async function run() {
  const days = {}; for (let i = 1; i < 7; i++) days[D(-i)] = true;
  const sleep = [], time = [];
  for (let i = 0; i < 40; i++) { sleep.push({ id: "z" + i, date: D(-i), bed: "23:00", wake: "07:00" }); const s = Date.now() - i * 864e5 - 5 * 36e5; time.push({ id: "t" + i, cat: "Study", start: s, end: s + 36e5 }); }
  const { page, errors, done } = await openApp({ mine: { skills: [{ id: "k1", name: "Read", days }], sleep, time, goals: [{ id: "g1", title: "Read 12 books", cur: 11, target: 12 }] }, theirs: { sleep: sleep.slice(0, 10) } });
  try {
    await page.waitForTimeout(900);
    check(await page.$("#hero #heroSky"), "Today hero has the live sky");
    const seen = await page.evaluate(() => JSON.parse(localStorage.getItem("duoTracker.v1.uMe.celebSeen") || "null"));
    check(seen && seen.lv >= 1 && seen.st === 6, "First visit only records a baseline (level " + (seen && seen.lv) + ", streak " + (seen && seen.st) + ")");
    check(!(await page.$("#celeb")), "No celebration on first visit");
    await page.click('[data-act="skill"][data-id="k1"]'); await page.waitForTimeout(1300);
    check(await page.$("#celeb"), "Ticking the skill to a 7-day streak celebrates");
    await page.click("#celeb"); await page.waitForTimeout(600);
    check(!(await page.$("#celeb")), "Tapping closes the celebration");
    await goTab(page, "duo"); await page.waitForTimeout(500);
    check(await page.$(".pond #pondCv"), "Duo tab shows the bond pond");
    const last = () => page.evaluate(() => { const L = [...document.querySelectorAll("#main .card,#main .ly-folds")].filter(e => e.getClientRects().length); return L.length > 2 && L.at(-1).matches(".pond"); });
    check(await last(), "The bond pond is the last thing on the Duo tab");
    await page.evaluate(() => { S.look = "clean"; render(); }); await page.waitForTimeout(300);
    check(await page.$(".ly-folds") && await last(), "In the clean layout it sits under the folded rows");
    await page.evaluate(() => { S.look = "full"; render(); }); await page.waitForTimeout(500);
    await page.click(".pond [data-act=galaxy]"); await page.waitForTimeout(900);
    check(await page.$("#galaxy canvas"), "Galaxy opens from the pond");
    const n = await page.$$eval("#galaxy .gx-n", e => e.map(x => x.textContent));
    check(n.length === 2 && /You/.test(n[0]), "Your galaxy and your duo's are both there (" + n.join(" / ") + ")");
    await page.keyboard.press("Escape"); await page.waitForTimeout(200);
    check(!(await page.$("#galaxy")) && !(await page.evaluate(() => document.documentElement.classList.contains("gx-on"))), "Escape closes the galaxy and gives scrolling back");
    await goTab(page, "stats");
    check(await page.$(".gx-ban [data-act=galaxy]"), "Stats has the galaxy banner");
    await goTab(page, "settings");
    await page.click("[data-act=skyTog]"); await goTab(page, "today"); await page.waitForTimeout(300);
    check(!(await page.$("#heroSky")), "Turning the live sky off removes it");
    await goTab(page, "settings"); await page.click("[data-act=celebTog]");
    check(await page.evaluate(() => localStorage.getItem("duoTracker.v1.uMe.celeb")) === "0", "Celebrations can be turned off (device only)");
    await page.click("[data-act=celebTry]"); await page.waitForTimeout(400);
    check(await page.$("#celeb h2"), "Preview a celebration still works when they're off");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
