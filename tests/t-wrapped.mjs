/* Week Wrapped */
import { openApp, goTab, check, ME, BUD } from "./harness.mjs";
const D = n => { const x = new Date(Date.now() - 3 * 36e5 + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const H = 36e5, now = Date.now();
const subjects = [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "Chemistry", color: "#ff7a59" }];

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("wrapped", async () => {
    const t = [];
    for (let i = 1; i < 12; i++) t.push({ id: "w" + i, cat: "Study", subjectId: i % 2 ? "s1" : "s2", start: now - i * 864e5 + 2 * H, end: now - i * 864e5 + 2 * H + (30 + i * 9) * 6e4 });
    const { page, errors, done } = await openApp({ mine: { subjects, time: t, gymSets: [] }, theirs: { subjects, time: t.slice(0, 5) } });
    await goTab(page, "stats");
    await page.click('[data-act="wrapOpen"][data-id="lwk"]');
    await page.waitForSelector("#wrap .wslide.on");
    const n = await page.$$eval("#wrap .wslide", s => s.length);
    check(n >= 6, "Wrapped has " + n + " slides");
    for (let i = 0; i < n - 1; i++) { await page.click("#wrap .wnav.r"); await page.waitForTimeout(80); }
    await page.waitForTimeout(900);
    const px = await page.evaluate(() => { const c = document.getElementById("wrapCv"); const d = c.getContext("2d").getImageData(540, 300, 1, 1).data; return d[0] + d[1] + d[2]; });
    check(px > 0, "the summary card is drawn on the last slide");
    await page.screenshot({ path: "/tmp/b1-wrap-last.png" });
    await page.click("#wrap .wnav.l"); await page.click("#wrap .wnav.l"); await page.click("#wrap .wnav.l"); await page.waitForTimeout(1200);
    await page.screenshot({ path: "/tmp/b1-wrap-mid.png" });
    await page.click('#wrap [data-act="wrapClose"]');
    check(!(await page.$("#wrap")), "Wrapped closes");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
