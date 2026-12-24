/* Copy text with its real reader. Too big to install for every pull request, so it only runs by hand after changing
   js/copytext/reader or models/copytext: npm pack onnxruntime-web@1.31.1, unpack it, then
   COPYTEXT_ENGINE=<that folder>/dist node run.mjs copytext-real */
import { goTab, check } from "./harness.mjs";
import { at, group } from "./dec-days.mjs";
import { ALL, addPage, done, pickPhoto, realEngine, shot, spot, text } from "./copytext-steps.mjs";

export default async function () {
  if (!process.env.COPYTEXT_ENGINE) { console.log("  skipped: COPYTEXT_ENGINE isn't set"); return 0; }
  return group("copy text, real reader", { now: at(24, 13), mine: {}, theirs: {} }, async page => {
    await addPage(page); await realEngine(page); await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw new Error(); }; });
    await goTab(page, "todo"); await page.click('[data-act="copytext"]'); await page.waitForSelector(".ctno"); await pickPhoto(page); await done(page); await page.waitForTimeout(300); await shot(page, "real");
    check(await text(page) === ALL, "The real reader gets every word: " + JSON.stringify(await text(page)));
    await page.evaluate(() => { const up = window.__page; window.__page = () => { const p = up(), c = document.createElement("canvas"); c.width = p.height; c.height = p.width; const g = c.getContext("2d"); g.translate(p.height, 0); g.rotate(Math.PI / 2); g.drawImage(p, 0, 0); return c; }; });
    await pickPhoto(page); await page.waitForTimeout(100); await done(page); check(await text(page) === ALL, "A sideways photo reads the same");
    const [x, y] = await spot(page, 150, 160); await page.mouse.click(x, y); check(await text(page) === "Revolution", "and it's turned upright, with the words where you see them: " + await text(page)); await shot(page, "real-sideways");
  });
}
