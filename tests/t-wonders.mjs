/* Wonders (Dec 22): the tab, Krishna's flute, and the lantern river with its private words. */
import { openApp, goTab, check } from "./harness.mjs";
import { wonderSeed } from "./wonder-seed.mjs";
const up = page => page.waitForFunction(() => wdNow && wdNow.el.classList.contains("on"), null, { timeout: 60000 });
/* this machine draws in software, so tests let the first frame through and then stop the drawing */
const still = page => page.evaluate(() => { window.__r = window.__r || window.requestAnimationFrame; window.requestAnimationFrame = () => 0; });
const go = page => page.evaluate(() => { if (window.__r) window.requestAnimationFrame = window.__r; });
const cloud = page => page.evaluate(async () => { const d = await db.collection("people/" + me + "/private").doc("lanterns").get(); return d.exists ? JSON.parse(d.data().json) : []; });
const LINE = "A <b>good</b> thing";
export default async function run() {
  const { page, errors, done } = await openApp({ ...wonderSeed(20), viewport: { width: 800, height: 500 } });
  try {
    await goTab(page, "wonders"); await page.waitForTimeout(300);
    check((await page.$$(".wdt [data-act=wonder]")).length === 3, "Wonders tab shows the three scenes");
    const pics = await page.$$eval(".wdt img", a => Promise.all(a.map(i => { i.loading = "eager"; return i.decode().then(() => i.naturalWidth > 0, () => false); })));
    check(pics.every(Boolean), "Each one has its picture");
    await page.click('.wdt [data-id="flute"]'); await up(page); await still(page);
    const f = await page.evaluate(() => { const A = wdNow.scene; let t = 1; A.P.mute(); A.P.tune(); for (let i = 0; i < 240; i++) A.P.step(t += 1 / 60, 1 / 60); A.light.pack(t); return { pts: A.light.count, feathers: A.light.alive.length, level: A.P.level }; });
    check(f.pts > 40 && f.feathers > 0 && f.level > .3, "The tune leaves light and feathers (" + JSON.stringify(f) + ")");
    check(await page.evaluate(() => getComputedStyle(document.querySelector(".app")).visibility) === "hidden", "The app underneath isn't drawn while a wonder is open");
    await page.keyboard.press("s"); check(await page.$("#flute"), "App shortcuts stay off inside a wonder");
    await page.keyboard.press("Escape"); check(!(await page.$("#flute")) && !(await page.evaluate(() => document.documentElement.classList.contains("wd-on"))), "Escape closes it");
    await go(page); await page.click('.wdt [data-id="river"]'); await up(page); await still(page);
    const kinds = await page.evaluate(() => [0, 1, 2].map(k => wdNow.scene.items.filter(i => i.l.k === k).length));
    check(kinds.every(n => n > 0), "The river has your lanterns, your duo's shared one and the full-day lamps (" + kinds + ")");
    await page.fill(".rv-form [name=x]", LINE); await page.click(".rv-go"); await page.waitForTimeout(1500);
    check((await cloud(page)).some(l => l.x === LINE && !l.sh), "Tonight's lantern is saved in the private place");
    check(!(await page.evaluate(() => JSON.stringify(S))).includes("good</b>"), "And not in anything your duo can read");
    check(await page.$(".rv-done"), "The box makes way once tonight's lantern is lit");
    await page.click("[data-rv=mine]"); check(await page.$eval(".rv-card p", e => e.textContent) === LINE, "Tapping shows the words exactly as typed");
    await page.check(".rv-card [name=sh]"); check(await page.evaluate(() => (S.lanterns || []).length) === 1, "Ticking the box shares just that one");
    await page.uncheck(".rv-card [name=sh]"); check(await page.evaluate(() => (S.lanterns || []).length) === 0, "Unticking takes it back");
    await page.click("[data-rv=del]"); check(await page.$(".rv-card"), "Remove asks once more");
    await page.click("[data-rv=del]"); await page.waitForTimeout(1500);
    const c = await cloud(page); check(!JSON.stringify(c).includes("good</b>") && c.filter(l => !l.del).length > 5, "Removed words are gone from the cloud, the rest stay");
    await page.click("[data-wd=close]"); check(!(await page.$("#river")), "Close button works");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
