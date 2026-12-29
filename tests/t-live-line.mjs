/* Online and typing go by the Realtime Database and stay out of Firestore, where each one costs reads */
import { openApp, ME, BUD, goTab, check } from "./harness.mjs";
import { fakeLine } from "./fake-second-line.mjs";

export default async function () {
  const { page, errors, done } = await openApp({ theirs: { nick: "Dhiya" } });
  const run = (f, a) => page.evaluate(f, a), wait = () => page.waitForTimeout(150);
  try {
    await goTab(page, "chat"); await fakeLine(page); await wait();
    const seen = () => run(u => (presInfo(u) || {}).txt, BUD.uid), live = (k, v) => run(([u, k, v]) => { ((window.__rt.v[k] ??= {})[u]) = v; window.__rt.tell(); }, [BUD.uid, k, v]);
    await live("live", { on: true, tab: "\u200bToday", ago: 0, at: Date.now() + 5e3 }); await wait(); check(/^Online now/.test(await seen()), "Online comes through");
    await live("type", Date.now()); await wait(); check(await run(u => typingNow(u), BUD.uid), "So does typing");
    const w = await run(u => { window.__writes.length = 0; for (let i = 0; i < 5; i++) { typSent = 0; typingSend(true); presWrite(true); } return window.__writes.filter(p => p === "people/" + u).length; }, ME.uid);
    check(w <= 1 && await run(u => window.__rt.v.live[u].on && window.__rt.v.type[u] > 0, ME.uid), "Mine go out here, and stay out of Firestore");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
