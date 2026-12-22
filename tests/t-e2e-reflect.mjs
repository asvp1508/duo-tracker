/* Reflect end-to-end encryption: old plaintext entries get sealed, new ones never go out readable, another device
   opens them with the passcode, a passcode change keeps the same key, the coach still reads them. Reset: t-e2e-reflect-reset. */
import { openApp, goTab, check, ME } from "./harness.mjs";
const day = d => { const x = new Date(Date.now() - d * 864e5); return x.toISOString().slice(0, 10); };
const P = `people/${ME.uid}/private/`;
const dump = page => page.evaluate(() => Object.fromEntries([...window.__store].filter(([k]) => k.includes("/private/"))));
const plain = docs => Object.entries(docs).filter(([k]) => /\/r-/.test(k)).some(([, v]) => "went" in v || "text" in v || "mood" in v);
export default async function () {
  let fails = 0;
  try {
    const d1 = day(3), d2 = day(2);
    const extra = {
      [P + "r-" + d1]: { date: d1, mood: "4", went: "old went " + d1, change: "", text: "plain secret one", updated: Date.now() - 3 * 864e5 },
      [P + "r-" + d2]: { date: d2, mood: "2", went: "", change: "", text: "plain secret two", updated: Date.now() - 2 * 864e5 },
    };
    /* device 1: first passcode, migration */
    const A = await openApp({ mine: {}, extra });
    await A.page.waitForTimeout(2500);
    let st = await dump(A.page);
    check(st[P + "key"] && st[P + "key"].cur && st[P + "key"].cur.w, "a wrapped key is stored");
    check(!JSON.stringify(st[P + "key"]).includes("1234"), "the passcode itself isn't stored");
    check(!plain(st) && st[P + "r-" + d1].ct && st[P + "r-" + d2].ct, "old plaintext entries were re-saved sealed");
    check(!JSON.stringify(st).includes("plain secret"), "no entry text readable anywhere in Firestore");
    check(st[P + "r-" + d1].updated === extra[P + "r-" + d1].updated, "sealing keeps the original save time");
    await goTab(A.page, "reflect"); await A.page.waitForTimeout(300);
    check((await A.page.textContent("#main")).includes("plain secret two"), "entries still read fine in the app");
    await A.page.fill('textarea[data-rf="went"]', "brand new secret"); await A.page.waitForTimeout(2500);
    st = await dump(A.page);
    const t = Object.keys(st).find(k => /\/r-/.test(k) && !k.endsWith(d1) && !k.endsWith(d2));
    check(t && st[t].ct && !JSON.stringify(st).includes("brand new secret"), "a new entry goes out sealed");
    check(/Saved privately/.test(await A.page.textContent("#rfMark")), "status says saved");
    check(A.errors.length === 0, "no script errors on device 1 " + A.errors.join("\n"));
    await A.done();

    /* device 2: nothing cached, same passcode opens everything */
    const B = await openApp({ mine: {}, extra: st });
    await B.page.waitForTimeout(1500); await goTab(B.page, "reflect"); await B.page.waitForTimeout(500);
    const tb = await B.page.textContent("#main");
    check(tb.includes("old went " + d1) && tb.includes("brand new secret"), "another device opens them with the passcode");
    /* change passcode: same key, new wrap */
    const kid0 = st[P + "key"].cur.kid, w0 = st[P + "key"].cur.w;
    await goTab(B.page, "settings"); await B.page.click('[data-act="rlChg"]');
    await B.page.fill('[data-form="rlChange"] [name="cur"]', "1234"); await B.page.fill('[data-form="rlChange"] [name="a"]', "9999"); await B.page.fill('[data-form="rlChange"] [name="b"]', "9999");
    await B.page.click('[data-form="rlChange"] button.go'); await B.page.waitForTimeout(2500);
    const st2 = await dump(B.page);
    check(st2[P + "key"].cur.kid === kid0 && st2[P + "key"].cur.w !== w0, "passcode change re-wraps the same key");
    check(B.errors.length === 0, "no script errors on device 2 " + B.errors.join("\n"));
    const B2 = B;

    /* the coach (if switched on) still reads your own unlocked reflections */
    const h = await B2.page.evaluate(() => JSON.stringify(coHistory(true, 60).reflections || []));
    check(h.includes("old went " + d1) && h.includes("brand new secret"), "the coach's opt-in reading still gets your decrypted reflections");
    check(B2.errors.length === 0, "no script errors after the coach check " + B2.errors.join("\n"));
    await B2.done();
  } catch (e) { fails++; console.log("  " + e.message); }
  return fails;
}
