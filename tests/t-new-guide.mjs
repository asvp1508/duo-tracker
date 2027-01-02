/* New features guide: opens once, walks through every feature, and each one is really where the guide says it is. */
import { openApp, goTab, check } from "./harness.mjs";
const mine = { subjects: [{ id: "s1", name: "Calculus", color: "#4f8cff" }] };
const PHONE = { width: 390, height: 844 }, LAPTOP = { width: 1280, height: 860 };

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  for (const [size, viewport] of [["laptop", LAPTOP], ["phone", PHONE]]) await run(size, async () => {
    const now = new Date(); now.setHours(9, 0, 0, 0); /* the Talk with Duo card only shows in the morning */
    const { page, errors, done } = await openApp({ mine, viewport, now: now.getTime() });
    await goTab(page, "today");
    const sun = await page.$('[data-act="sunNo"]'); if (sun) await sun.click(); /* on phones the row waits behind the Sunday invite */
    await page.click('.nftoday [data-act="newsGo"]');
    const total = await page.evaluate(() => NF_ALL.length);
    check(total === 26 && (await page.$$("#newsSheet [data-nk]")).length === 26, size + ": the list has all 26 features");
    await page.screenshot({ path: `/tmp/nf-${size}-list.png` });
    await page.click("#newsSheet [data-next]");
    const bad = [];
    for (let i = 0; i < total; i++) {
      await page.waitForTimeout(400);
      const r = await page.evaluate(() => {
        const s = nfSpot(), b = document.getElementById("nfBox"), k = NF[0]; if (!s) return k + " not found";
        const a = s.getBoundingClientRect(), c = b.getBoundingClientRect();
        if (!a.width || !a.height) return k + " hidden";
        const top = Math.max(0, a.top), low = Math.min(innerHeight, a.bottom); if (low - top < 20) return k + " off screen";
        const cover = a.right > c.left && a.left < c.right ? Math.max(0, Math.min(low, c.bottom) - Math.max(top, c.top)) : 0;
        if ((low - top - cover) < Math.min(60, a.height * .8)) return k + " covered by the box";
        if (c.top < 0 || c.bottom > innerHeight) return k + " box off screen";
        if (NF[5] && !ACT[NF[5]]) return k + " can't be tried"; return ""; });
      if (r) bad.push(r);
      if (["five", "voice", "air", "face", "closet", "barcode"].includes(await page.evaluate(() => NF[0]))) await page.screenshot({ path: `/tmp/nf-${size}-${i}.png` });
      await page.click('#nfBox .go');
    }
    check(!bad.length, size + ": every feature is on screen and not covered " + bad.join(", "));
    check(!(await page.$("#nfBox")), size + ": Finish closes the guide");
    check(await page.evaluate(() => nfCount()) === 26, size + ": all 26 are ticked");
    await goTab(page, "today"); check(!(await page.$(".nftoday")), size + ": the reminder on Today goes away");
    check(!errors.length, size + ": no script errors " + errors.join("\n"));
    await done();
  });

  await run("around it", async () => {
    const { page, errors, done } = await openApp({ mine });
    await page.evaluate(() => { lsSet(".news", "dec19"); tourAuto(); });
    await page.waitForSelector("#newsSheet"); check(true, "It opens by itself for someone who hasn't had it");
    await page.click('#newsSheet [data-nk="desk"]'); check(await page.evaluate(() => tab) === "study", "Tapping a feature goes to its tab");
    await page.click('#nfBox [data-act="desk"]'); await page.waitForSelector("#desk"); check(true, "Try it opens the feature");
    await page.keyboard.press("Escape"); await page.evaluate(() => document.getElementById("desk")?.remove());
    await goTab(page, "food"); await page.click('#nfBox [data-act="nfGo"]');
    check(await page.evaluate(() => tab) === "study", "Take me there goes back to it");
    await page.click('#nfBox [data-act="nfClose"]');
    await page.evaluate(() => { document.querySelector("#newsSheet")?.remove(); lsSet(".news", "dec19"); tourAuto(); }); await page.waitForTimeout(800);
    check(!(await page.$("#newsSheet")), "A second device doesn't pop it up again");
    await goTab(page, "today"); { const sun = await page.$('[data-act="sunNo"]'); if (sun) await sun.click(); } await page.click('[data-act="nfOff"]'); check(!(await page.$(".nftoday")), "Hide puts the reminder away");
    check(!errors.length, "no script errors " + errors.join("\n")); await done();
  });
  return fails;
}
