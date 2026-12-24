/* Digital closet: other devices, asking your duo, and "Erase everything" */
import { goTab, check, unlock } from "./harness.mjs";
import { at, main, group } from "./dec-days.mjs";
import { PIECES, addAll, weather } from "./closet-seed.mjs";

export default async function () {
  return await group("closet sync", { now: at(24, 13), mine: {}, theirs: {}, viewport: { width: 1280, height: 860 } }, async page => {
    await goTab(page, "closet"); await weather(page, 70, 60); await addAll(page, [PIECES[0], PIECES[4], PIECES[6]]);
    await page.waitForTimeout(300); await page.evaluate(() => ACT.clWear()); await page.waitForTimeout(400);
    /* a second device: same account, nothing saved on it */
    await goTab(page, "today"); await page.evaluate(() => { localStorage.clear(); }); await page.reload(); await unlock(page); await page.waitForSelector("#tabs [data-tab]");
    check(await page.evaluate(() => !CL.u && !Object.keys(CLP).length), "The app opens without loading the closet");
    await goTab(page, "closet"); await page.waitForFunction(() => Object.keys(CLP).length === 3);
    check(/You're wearing this today/.test(await main(page)) && (await page.locator(".clcard img").count()) === 3, "Another device gets the clothes and today's outfit");
    /* a change made elsewhere wins when it's newer, and loses when it's older */
    await page.evaluate(async () => { const x = clItems()[0], ref = clDoc("closet"); await ref.set({ ["i_" + x.id]: { ...x, n: "Old name", t: x.t - 5 } }, { merge: true }); CL.at = 0; await clPull(); });
    check(!/Old name/.test(await main(page)), "An older change from another device is ignored");
    await page.evaluate(async () => { const x = clItems()[0], ref = clDoc("closet"); await ref.set({ ["i_" + x.id]: { ...x, n: "Lucky one", t: x.t + 5 } }, { merge: true }); CL.at = 0; await clPull(); });
    check(/Lucky one/.test(await main(page)), "A newer one shows up");
    const sent = () => page.evaluate(() => (CHAT[me] ? CHAT[me].m.length : 0)), n = await sent();
    await page.click('[data-act="clAsk"]'); await page.waitForSelector(".picbar img");
    check(await sent() === n && /Photo ready/.test(await main(page)), "Ask puts the outfit in the chat box, and nothing is sent until you press Send");
    await page.evaluate(() => clWipe()); await page.waitForTimeout(200);
    check(await page.evaluate(() => ![...__store.keys()].some(k => k.includes("/zz-")) && !clItems().length), "Erase everything clears the closet and its pictures");
  });
}
