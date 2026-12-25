/* Two people in the app at once for the call tests: each has their own fake Firestore, and this passes their call docs across. */
import { openApp, ME, BUD } from "./harness.mjs";
const doc = u => `people/${u}/parts/call`;
export async function pair(sizes = []) {
  const a = await openApp({ viewport: sizes[0] }), b = await openApp({ as: BUD, browser: a.browser, viewport: sizes[1] });
  const last = {}; let on = true, busy = false;
  for (const p of [a.page, b.page]) await p.evaluate(() => { vcIce = async () => []; });
  const pass = async (from, to, uid) => {
    const d = await from.page.evaluate(k => JSON.stringify(__store.get(k) || null), doc(uid));
    if (d === "null" || d === last[uid]) return; last[uid] = d;
    await to.page.evaluate(([k, d]) => firebase.firestore().doc(k).set(JSON.parse(d)), [doc(uid), d]);
  };
  const t = setInterval(async () => { if (busy || !on) return; busy = true; try { await pass(a, b, ME.uid); await pass(b, a, BUD.uid); } catch (e) {} busy = false; }, 80);
  const writes = (p, uid) => p.page.evaluate(k => __writes.filter(w => w === k).length, doc(uid));
  return { a, b, writes, wire: v => { on = v; }, done: async () => { clearInterval(t); await b.done(); await a.done(); } };
}
export const live = p => p.page.waitForFunction(() => vc && vc.live && vc.dc && vc.dc.readyState === "open", null, { timeout: 15000 });
/* is that picture really moving? */
export const plays = (p, sel) => p.page.waitForFunction(s => { const v = document.querySelector("#vcall " + s + " video"); return v && v.videoWidth > 0 && v.currentTime > 0; }, sel, { timeout: 12000 }).then(() => true, () => false);
export const snap = (p, n) => process.env.SHOTS ? p.page.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) : null;
export const press = (p, k) => p.page.click(`#vcall .vb[data-vc="${k}"]:visible, #vcall [data-vc="${k}"]:visible`);
