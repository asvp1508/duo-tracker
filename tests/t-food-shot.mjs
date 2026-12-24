/* Calories from a screenshot (Dec 24): the picture goes to a fake Gemini, the form fills in, one tap logs it */
import { goTab, check } from "./harness.mjs";
import { at, D, main, shot, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
const reply = o => () => JSON.stringify(o);
const meal = { kind: "screenshot", total: 700, foods: [{ name: "Chicken <b>rice</b>", kcal: "520", protein: 38, carbs: 60, fat: 12 }, { name: "Mango lassi", kcal: 180, protein: null, carbs: null, fat: null }] };

/* a tall phone-shaped picture drawn in the page */
const pick = async page => {
  const b64 = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 1170; c.height = 2532; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 1170, 2532); g.fillStyle = "#111"; g.font = "60px sans-serif"; g.fillText("About 520 calories", 80, 300); return c.toDataURL("image/png").split(",")[1]; });
  await page.setInputFiles("#fpFile", { name: "shot.png", mimeType: "image/png", buffer: Buffer.from(b64, "base64") });
};

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("screenshot " + name, { now: at(24, 13), mine: {}, theirs: {}, viewport }, async page => {
      const foods = () => page.evaluate(() => S.food.map(f => [f.date, f.name, f.kcal, f.p]));
      const fake = await fakeGemini(page, () => D(24)); fake.reply = reply(meal);
      await goTab(page, "food"); await shot(page, name + "-start");
      await pick(page); await page.waitForSelector('.fpbox [data-tab="coach"]', { timeout: 9000 });
      check(fake.bodies.length === 0, "Without a key nothing is sent, and it points to Coach");
      await page.evaluate(() => { CO_.key = "k-test-123456"; CO_.model = "gemini-3.0-flash"; CO_.models = [CO_.model]; });
      await pick(page); await page.waitForSelector('[data-form="foodShot"]');
      const b = fake.bodies[0].b, img = b.contents[0].parts[0].inlineData;
      check(img.mimeType === "image/jpeg" && img.data.length > 1000 && !JSON.stringify(b).includes("USER DATA"), "Only the picture goes out, none of my logs");
      check((await foods()).length === 0 && /Add 2 foods · 700 kcal/.test(await main(page)), "Form fills in and nothing is logged yet");
      check(!(await page.$(".fpoff")), "No warning when the total matches"); await shot(page, name + "-filled");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
      await page.fill('[name^="kcal_"] >> nth=0', "500");
      check(/Add 2 foods · 680 kcal/.test(await page.textContent("#fpAdd")), "Total follows an edit");
      await page.evaluate(() => render()); check(await page.inputValue('[name^="kcal_"] >> nth=0') === "500", "An edit survives a redraw");
      await page.click("#fpAdd"); await page.waitForTimeout(200);
      check(JSON.stringify(await foods()) === JSON.stringify([[D(24), "Chicken <b>rice</b>", 500, 38], [D(24), "Mango lassi", 180, 0]]), "One tap logs both, with my fix");
      check(!(await page.$('[data-form="foodShot"]')), "The form goes away");
      await page.click("#undo"); await page.waitForTimeout(200); check((await foods()).length === 0, "Undo takes both back");
      fake.reply = reply({ ...meal, total: 900 }); await pick(page); await page.waitForSelector(".fpoff");
      check(/says 900 kcal in total, but these add up to 700/.test(await main(page)), "Warns when the numbers don't add up");
      await page.click('[data-act="fpDrop"] >> nth=0'); check(/Add 1 food · 180 kcal/.test(await main(page)), "A food can be left out");
      await page.click('[data-act="fpCancel"]'); check((await foods()).length === 0 && await page.$(".fpgo"), "Cancel logs nothing");
      fake.reply = reply({ kind: "none", foods: [], total: null }); await pick(page); await page.waitForSelector('[data-act="fpRetry"]');
      check(/Couldn't find any calories/.test(await main(page)), "A picture with no food says so"); await shot(page, name + "-none");
      fake.reply = reply(meal); await page.click('[data-act="fpRetry"]'); await page.waitForSelector('[data-form="foodShot"]'); check(true, "Try again works");
      fake.mode = "429"; await pick(page); await page.waitForSelector('[data-act="fpRetry"]');
      check(/free limit/.test(await main(page)), "Free limit is explained");
    });
  return fails;
}
