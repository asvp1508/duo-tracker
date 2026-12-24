/* Study timelapse: a session cut off by a closed tab, and two accounts on one device */
import { goTab, check, unlock } from "./harness.mjs";
import { subjects, group } from "./dec-days.mjs";
import { film, pics } from "./lapse-camera.mjs";

export default async function () {
  let fails = 0;
  fails += await group("cut off mid-film", { mine: { subjects, timer: { cat: "Study", subjectId: "s1", start: Date.now() - 36e5 } } }, async page => {
    await page.context().grantPermissions(["camera", "microphone"]);
    await page.evaluate(() => { LPC.gap = 100; }); await goTab(page, "study"); await film(page); await page.click(".lpset .go"); await pics(page, 26);
    check(await page.evaluate(async () => (await lpFrames(LP.on.id))[0].ms > 35e5), "Filming a session that's already going keeps its clock");
    await page.reload(); await unlock(page); await goTab(page, "study");
    await page.waitForSelector('[data-act="lpRetry"]'); await page.click('[data-act="lpRetry"]');
    await page.waitForFunction(() => LP.clips.length === 1 && !LP.left, null, { timeout: 30000 }); check(true, "A closed tab's pictures can still become a clip");
    const other = await page.evaluate(async () => { const m = me; me = "someone-else"; const n = (await lpMine("clips")).length; me = m; return n; });
    check(other === 0, "Another account on this device can't see it");
  });
  return fails;
}
