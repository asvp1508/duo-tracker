/* Reflect encryption after "Reset with Google" on a device with nothing cached: a new key is made, entries only in
   the account stay sealed, a wrong old passcode opens nothing, the right one opens and re-seals them. */
import { openApp, check, goTab, ME } from "./harness.mjs";
const day = d => { const x = new Date(Date.now() - d * 864e5); return x.toISOString().slice(0, 10); };
const P = `people/${ME.uid}/private/`;
const dump = page => page.evaluate(() => Object.fromEntries([...window.__store].filter(([k]) => k.includes("/private/"))));
export default async function () {
  let fails = 0;
  try {
    const d1 = day(3), d2 = day(2);
    const extra = {
      [P + "r-" + d1]: { date: d1, mood: "4", went: "old went " + d1, change: "", text: "x", updated: Date.now() - 3 * 864e5 },
      [P + "r-" + d2]: { date: d2, mood: "2", went: "", change: "", text: "plain secret two", updated: Date.now() - 2 * 864e5 },
    };
    const A = await openApp({ mine: {}, extra }); await A.page.waitForTimeout(2500);
    const st2 = await dump(A.page), kid0 = st2[P + "key"].cur.kid; await A.done();
    const D = await openApp({ mine: {}, extra: st2, noUnlock: true });
    await D.page.waitForSelector('#rlGate [data-form="rlUnlock"]');
    D.page.on("dialog", d => d.accept());
    await D.page.click('[data-act="rlForgot"]'); await D.page.waitForSelector('#rlGate [data-form="rlSet"]');
    for (const i of await D.page.$$('#rlGate input[type=password]')) await i.fill("5555");
    await D.page.click('#rlGate form button'); await D.page.waitForSelector("#rlGate", { state: "detached" }); await D.page.waitForTimeout(2500);
    const st3 = await dump(D.page);
    check(st3[P + "key"].cur.kid !== kid0 && st3[P + "key"].old.some(w => w.kid === kid0), "reset makes a new key and keeps the old wrap");
    await goTab(D.page, "reflect"); await D.page.waitForTimeout(500);
    let td = await D.page.textContent("#main");
    check(/2 older reflections are sealed/.test(td) && !td.includes("old went " + d1), "account-only entries stay sealed after a reset");
    await D.page.fill('[data-form="rkOld"] input', "0000"); await D.page.click('[data-form="rkOld"] button'); await D.page.waitForTimeout(300);
    check((await D.page.textContent("#main")).includes("sealed"), "a wrong old passcode opens nothing");
    await D.page.fill('[data-form="rkOld"] input', "1234"); await D.page.click('[data-form="rkOld"] button'); await D.page.waitForTimeout(2500);
    td = await D.page.textContent("#main");
    check(td.includes("old went " + d1) && !/older reflection/.test(td), "the old passcode opens them again");
    const st4 = await dump(D.page), nk = st4[P + "key"].cur.kid;
    check(Object.entries(st4).filter(([k]) => /\/r-/.test(k)).every(([, v]) => v.k === nk), "and they're re-sealed under the new key");
    check(D.errors.length === 0, "no script errors on device 4 " + D.errors.join("\n"));
    await D.done();
  } catch (e) { fails++; console.log("  " + e.message); }
  return fails;
}
