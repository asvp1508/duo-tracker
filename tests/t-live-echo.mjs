/* Staying live: a heartbeat that never comes back through the listening connection restarts it; one that comes back is proof it's alive */
import { openApp, check } from "./harness.mjs";

export default async function () {
  const { page, errors, done } = await openApp();
  const run = f => page.evaluate(f);
  try {
    await run(() => { window.__n = 0; LIVE.fdb.disableNetwork = async () => { window.__n++; }; LIVE.fdb.enableNetwork = async () => {}; });
    await run(() => { LIVE.ok = 1; liveEcho({ hasPendingWrites: true, fromCache: false }); });
    check(await run(() => LIVE.ok === 1 && LIVE.ask > 0), "My own unsent copy doesn't count as proof");
    await run(() => liveEcho({ hasPendingWrites: false, fromCache: false }));
    check(await run(() => LIVE.ok > 1 && !LIVE.ask), "The server's copy does");
    await page.waitForTimeout(4500); check(await run(() => window.__n === 0), "Nothing restarts while it's fine");
    await run(() => { LIVE.ask = Date.now() - 13e3; }); await page.waitForTimeout(4500);
    check(await run(() => window.__n === 1), "Waiting too long restarts the connection, once");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
