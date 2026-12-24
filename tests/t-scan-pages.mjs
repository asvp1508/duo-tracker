/* Page scanner: finding and cleaning pages from photos, fixing and ordering them */
import { goTab, check } from "./harness.mjs";
import { at, group } from "./dec-days.mjs";
import { addPhoto } from "./scan-photo.mjs";
import { CORNERS, SIZES, idle, jpeg, off, pick, shot } from "./scan-steps.mjs";

export default async function () {
  let fails = 0;
  for (const [name, viewport] of SIZES)
    fails += await group("scan pages " + name, { now: at(24, 13), mine: {}, theirs: {}, viewport }, async page => {
      await addPhoto(page);
      await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw new Error("none"); }; });
      await goTab(page, "todo"); await page.click('[data-act="scan"]');
      await pick(page, [await jpeg(page, CORNERS), await jpeg(page, CORNERS, { n: 2 }), await jpeg(page, CORNERS, { n: 3 }), await jpeg(page, CORNERS, { bare: true })]);
      check(await page.evaluate(() => SCN.pages.length) === 4 && await off(page, 2) < .012, "The page is found in each photo");
      check(/Couldn't find the page edges on one page/.test(await page.textContent(".scnmsg")), "A photo with no page in it says so"); await shot(page, name + "-pages");
      const clean = await page.evaluate(async () => { const p = SCN.pages[0], c = scnShrink(await scnOpenPic(p.out)), g = c.getContext("2d"), at = (x, y) => [...g.getImageData(c.width * x | 0, c.height * y | 0, 1, 1).data].slice(0, 3); let ink = 0; const d = g.getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4) if (d[i] < 90) ink++; return { paper: Math.min(...[[.05, .5], [.95, .5], [.95, .95], [.5, .97], [.05, .04]].flatMap(p => at(...p))), ink: ink / (d.length / 4), r: p.w / p.h }; });
      check(clean.paper > 235 && clean.ink > .003 && clean.ink < .1, "Shadows are gone: white paper, dark ink " + JSON.stringify(clean));
      check(clean.r > .6 && clean.r < .95, "The page is upright");
      await page.click(".scngrid li:nth-child(4) [aria-label^='Delete']"); check(await page.evaluate(() => SCN.pages.length) === 3, "A page can be deleted");
      await page.click('[data-sc="undel"]'); check(await page.evaluate(() => SCN.pages.length) === 4, "And brought back"); await page.click(".scngrid li:nth-child(4) [aria-label^='Delete']");
      const first = await page.evaluate(() => SCN.pages[0].id); await page.click(".scngrid li:nth-child(1) [data-sc=right]"); check(await page.evaluate(a => SCN.pages[1].id === a, first), "Pages can be reordered");
      await page.click(".scngrid li:nth-child(1) .scnthumb"); await page.waitForSelector("#scnPhoto"); await page.waitForTimeout(200);
      const dot = await page.locator('[data-corner="0"]').boundingBox(), q0 = await page.evaluate(() => SCN.pages[0].q[0]);
      await page.mouse.move(dot.x + 24, dot.y + 24); await page.mouse.down(); await page.mouse.move(dot.x + 54, dot.y + 64, { steps: 4 }); check(await page.isVisible("#scnLoupe"), "Dragging a corner shows the magnifier"); await shot(page, name + "-corner"); await page.mouse.up(); await idle(page);
      check(await page.evaluate(q => SCN.pages[0].q[0][0] > q[0] + .03, q0), "The corner moves"); await page.click('[data-sc="seek"]'); await page.waitForTimeout(700); await idle(page); check(await off(page, 0) < .012, "Find edges puts it back");
      await page.click('[data-sc="turn"]'); await idle(page); check(await page.evaluate(() => SCN.pages[0].w > SCN.pages[0].h), "Turn lays it on its side");
      await page.click('[data-sc="look1"][data-id="bw"]'); await idle(page); check(await page.evaluate(() => SCN.pages[0].look + SCN.pages[1].look) === "bwclean", "One page can have its own look"); await page.click('[data-sc="back"]');
    });
  return fails;
}
