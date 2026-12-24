/* Page scanner: the live camera finds a page, snaps it by itself and turns off when you leave */
import { goTab, check } from "./harness.mjs";
import { at, group } from "./dec-days.mjs";
import { addPhoto } from "./scan-photo.mjs";
import { CORNERS, SIZES, fakeCamera, off, shot } from "./scan-steps.mjs";

export default async function () {
  let fails = 0;
  for (const [name, viewport] of SIZES)
    fails += await group("scan camera " + name, { now: at(24, 13), mine: {}, theirs: {}, viewport }, async page => {
      await addPhoto(page); await fakeCamera(page); await page.evaluate(c => window.__show(window.__photo(c, { bare: true })), CORNERS);
            await goTab(page, "todo"); await page.click('[data-act="scan"]'); await page.waitForFunction(() => /Point at a page/.test(document.getElementById("scHint").textContent));
      await page.waitForTimeout(1800); check(await page.evaluate(() => SC.pages.length) === 0, "An empty table is not snapped");
      await page.evaluate(c => window.__show(window.__photo(c)), CORNERS); await page.waitForTimeout(700); await shot(page, name + "-camera");
      await page.waitForFunction(() => SC.pages.length === 1, null, { timeout: 15000 }); await page.waitForTimeout(500); await shot(page, name + "-fly");
      check(await off(page, 0) < .012, "The camera snaps a still page by itself, corners in place");
      await page.waitForTimeout(3000); check(await page.evaluate(() => SC.pages.length) === 1, "The same page isn't snapped twice");
      await page.evaluate(c => window.__show(window.__photo(c, { bare: true })), CORNERS); await page.waitForTimeout(1200);
      await page.evaluate(c => window.__show(window.__photo(c, { n: 2 })), CORNERS); await page.waitForFunction(() => SC.pages.length === 2, null, { timeout: 15000 }); check(true, "The next page is");
      await page.waitForFunction(() => scCam && !scCam.shot); await page.click("#scDone");
      check(await page.evaluate(() => window.__stream.getTracks().every(t => t.readyState === "ended")), "Leaving the camera turns it off");
      await page.evaluate(() => scClose());
      await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw Object.assign(new Error("no"), { name: "NotAllowedError" }); }; });
      await page.click('[data-act="scan"]'); await page.waitForSelector(".scno"); check(/camera is blocked/.test(await page.textContent(".scno")), "A blocked camera explains itself and offers photos"); await shot(page, name + "-blocked");
    });
  return fails;
}
