/* Barcode scanner, when things go wrong: odd or missing label info, a dead network, a blocked camera */
import { goTab, check } from "./harness.mjs";
import { at, D, shot, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { barcodeFakes, products, tools, SPREAD, NEW } from "./barcode-fakes.mjs";

export default () => group("barcode misses", { now: at(24, 13), mine: {}, theirs: {}, viewport: { width: 390, height: 844 } }, async page => {
  const { scan, type, val, form, cancel } = tools(page), net = await barcodeFakes(page, products); await goTab(page, "food");
  await type(SPREAD); await form();
  check(await val("n") === "100" && await val("kcal") === "538" && await page.$(".fpoff"), "No serving size: grams, and a warning when the numbers look off"); await cancel();
  net.status = 503; await type(NEW); await page.waitForSelector('[data-act="bcRetry"]'); net.status = 0;
  await page.click('[data-act="bcRetry"]'); await page.waitForSelector('[data-act="bcLabel"]'); check(true, "Try again works, and an unknown food offers a label picture"); await shot(page, "miss");
  const fake = await fakeGemini(page, () => D(24)); fake.reply = () => JSON.stringify({ kind: "screenshot", total: 90, foods: [{ name: "Oat bar", kcal: 90, protein: 2, carbs: 15, fat: 3 }] });
  await page.evaluate(() => fpKey()); await page.evaluate(() => { CO_.key = "k-test-123456"; CO_.model = "gemini-3.0-flash"; CO_.models = [CO_.model]; });
  const [pick] = await Promise.all([page.waitForEvent("filechooser"), page.click('[data-act="bcLabel"]')]);
  await pick.setFiles({ name: "l.png", mimeType: "image/png", buffer: await page.screenshot() });
  await page.waitForSelector('[data-form="foodShot"]'); await page.click("#fpAdd"); await page.waitForTimeout(200);
  await type(NEW); await form(); check(await val("name") === "Oat bar" && await val("kcal") === "90", "Its label is remembered for the next scan"); await cancel();
  await page.evaluate(() => { __cam.deny = true; }); await scan(""); await page.waitForFunction(() => /blocked/.test(document.querySelector(".bchint").textContent)); check(true, "A blocked camera says so");
  await page.evaluate(() => { tab = "today"; render(); }); check(!(await page.$("#bcCam")), "Leaving the tab closes it");
  check(await page.evaluate(() => bcClean("04252614", true)) === "042100005264", "Short US codes are written out in full");
});
