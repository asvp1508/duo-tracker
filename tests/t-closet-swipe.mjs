/* Digital closet: swiping, keeping a piece, saving, wearing, and what's left out tomorrow */
import { goTab, check } from "./harness.mjs";
import { at, D, main, shot, group } from "./dec-days.mjs";
import { PIECES, addAll, weather } from "./closet-seed.mjs";

const drag = async (page, dx, dy = 0) => {
  const b = await page.locator(".clcard.top").boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(500);
};

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("closet swipe " + name, { now: at(24, 13), mine: {}, theirs: {}, viewport }, async page => {
      await goTab(page, "closet"); await weather(page, 45, 32, 70, 61); await addAll(page, PIECES);
      const a = await page.evaluate(() => clNow().ids.join()); await drag(page, 10, 120); check(await page.evaluate(() => clNow().ids.join()) === a, "Scrolling over the card doesn't swipe it");
      await drag(page, -170); check(await page.evaluate(() => clNow().ids.join()) !== a, "Swipe left shows another outfit");
      await page.click('[data-act="clBack"]'); check(await page.evaluate(() => clNow().ids.join()) === a, "Back brings it back");
      const tee = await page.evaluate(() => clItems().find(x => x.k === "shirt").id);
      await page.evaluate(id => ACT.clPin(id), tee); await page.evaluate(() => ACT.clNext());
      check(await page.evaluate(id => clDeck().length > 1 && clDeck().every(o => o.includes(id)), tee), "Keep holds one piece while the rest changes");
      await page.click('[data-act="clSave"]'); check(/Saved outfits/.test(await main(page)), "The heart saves an outfit");
      await drag(page, 170); check(/You're wearing this today/.test(await main(page)) && await page.evaluate(d => clWore(d).length > 1, D(24)), "Swipe right wears it"); await shot(page, name + "-worn");
      check(/Wearing:/.test(await page.evaluate(() => clBrief())), "The morning brief knows");
      const wore = await page.evaluate(() => clWore(today()));
      await page.evaluate(() => { ACT.clDay("tm"); clEdit(clItems().find(x => x.k === "tee").id, { wash: 1 }); render(); });
      check(await page.evaluate(() => clDeck().every(o => !o.some(i => clItem(i).wash))), "Clothes in the wash are left out");
      check(await page.evaluate(w => { const t = w.find(i => clSlot(clItem(i)) === "top"); return !clDeck()[0].includes(t) || clDeck().length < 3; }, wore), "Tomorrow doesn't start with today's top");
    });
  return fails;
}
