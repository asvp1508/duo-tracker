/* Barcode scanner (Dec 24): the camera reads a drawn barcode with the real reader, the label fills in, one tap logs it */
import { goTab, check } from "./harness.mjs";
import { at, D, shot, group } from "./dec-days.mjs";
import { barcodeFakes, products, tools, COOKIE } from "./barcode-fakes.mjs";

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("barcode " + name, { now: at(24, 13), mine: {}, theirs: {}, viewport }, async page => {
      const { scan, type, val, foods, form, cancel } = tools(page), live = () => page.evaluate(() => __cam.live);
      const net = await barcodeFakes(page, products); await goTab(page, "food"); await shot(page, name + "-start");
      await scan(""); await page.waitForFunction(() => /inside the box/.test(document.querySelector(".bchint").textContent)); await shot(page, name + "-camera");
      await page.keyboard.press("Escape"); check(!(await page.$("#bcCam")) && await live() === 0, "Escape closes it and turns the camera off");
      await scan(COOKIE); await form();
      check(await live() === 0 && net.asked.length === 1, "A real barcode is read, looked up once, and the camera goes off");
      check(await val("name") === "Crunchy Choc <b>Cookies</b>" && await val("kcal") === "160" && (await foods()).length === 0, "The label fills in and nothing is logged yet"); await shot(page, name + "-filled");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
      await page.fill('[data-form="barcode"] [name="n"]', "1.5"); check(await val("kcal") === "240" && await val("c") === "38", "One and a half servings");
      await page.selectOption('[data-form="barcode"] [name="by"]', "g"); check(await val("n") === "51" && await val("kcal") === "240", "Switching to grams keeps the amount");
      await page.selectOption('[data-form="barcode"] [name="by"]', "serv"); await page.fill('[data-form="barcode"] [name="n"]', "2");
      await page.evaluate(() => render()); check(await val("kcal") === "320" && await val("n") === "2", "The amount survives a redraw");
      await page.fill('[data-form="barcode"] [name="kcal"]', "300"); await page.click("#bcAdd"); await page.waitForTimeout(200);
      check(JSON.stringify(await foods()) === JSON.stringify([[D(24), "Crunchy Choc <b>Cookies</b> (2 servings)", 300, 2]]), "One tap logs it, with my fix");
      await page.click("#undo"); await page.waitForTimeout(200); check((await foods()).length === 0, "Undo takes it back");
      await type(COOKIE); await form(); check(net.asked.length <= 2, "Typing works"); await cancel();
      const n = net.asked.length; await type(COOKIE); await form(); check(net.asked.length === n, "A food seen before isn't looked up again"); await cancel();
      await type("044000032028"); check(/doesn't look right/.test(await page.textContent(".bchint")), "A typo is caught"); await page.click(".bcx");
    });
  return fails;
}
