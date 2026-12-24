/* Digital closet: adding clothes, outfits that fit the weather, and staying small in Firebase */
import { goTab, check } from "./harness.mjs";
import { at, main, shot, group } from "./dec-days.mjs";
import { PIECES, addAll, weather } from "./closet-seed.mjs";

const now = page => page.evaluate(() => (clNow().ids || []).map(i => clItem(i).k));

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("closet " + name, { now: at(24, 13), mine: {}, theirs: {}, viewport }, async page => {
      const priv = () => page.evaluate(() => [...__store.keys()].filter(k => k.includes("/zz-")).sort());
      await goTab(page, "closet"); check(/Snap your clothes once/.test(await main(page)), "An empty closet says how to start"); await shot(page, name + "-empty");
      await weather(page, 75, 65); await addAll(page, PIECES.slice(0, 1)); check(/Add a bottom/.test(await main(page)), "With only a top it asks for a bottom");
      await addAll(page, PIECES.slice(1));
      const all = await page.evaluate(() => clItems().map(x => ({ k: x.k, name: clName(x), s: x.s, r: CLP[x.id].w / CLP[x.id].h })));
      check(all.length === 8 && all.some(x => x.name === "Green t-shirt") && all.some(x => x.name === "Navy hoodie"), "Every piece is in, named by its color");
      check(all.find(x => x.k === "jeans").r < .6 && all.find(x => x.k === "sneakers").r > 1, "Pieces are cut out and trimmed, both shoes included");
      check(all.every(x => x.s < 9e4), "Each picture is under 90 KB");
      check(JSON.stringify(await priv()) === '["people/uMe/private/zz-closet","people/uMe/private/zz-pics-0"]', "Eight pieces take two documents, in the private folder");
      check(!(await page.evaluate(() => JSON.stringify(S))).includes("clItem") && !(await page.evaluate(() => "closet" in S)), "Nothing lands in the data your duo can read");
      let k = await now(page); check(k.includes("shorts") && !k.includes("hoodie") && !k.includes("sweater"), "75° gives something light: " + k); await shot(page, name + "-warm");
      await weather(page, 45, 32, 70, 61); k = await now(page); check(k.includes("jeans") && k.includes("hoodie") && !k.includes("sandals"), "45° and rain gives a layer and closed shoes: " + k);
      check(/umbrella/.test(await main(page)), "It mentions the umbrella");
      if (name === "phone") await page.click('.phtabs button:has-text("My clothes")');
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen"); await shot(page, name + "-clothes");
      page.once("dialog", d => d.accept()); await page.click(".cltile >> nth=0"); await shot(page, name + "-piece"); await page.click("#clSheet [data-del]"); await page.waitForTimeout(150);
      check(await page.evaluate(() => clItems().length === 7 && Object.keys(__store.get("people/uMe/private/zz-pics-0")).length === 7), "Removing a piece deletes its picture too");
    });
  return fails;
}
