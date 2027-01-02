/* The Movie tab (one second a day) was removed in January 2027. Nothing shows it any more, and clips already filmed stay in the
   account and on the device. */
import { goTab, check, ME } from "./harness.mjs";
import { at, D, subjects, main, group } from "./dec-days.mjs";
const priv = `people/${ME.uid}/private/`, clip = priv + "z-c-" + D(23), month = priv + "z-i-2026-12";
const extra = { [clip]: { b: "bytes", mt: "video/mp4", t: 5 }, [month]: { [D(23)]: { t: 5, mt: "video/mp4", w: 9, h: 16, n: 5, th: "", gone: 0 } } };
const GONE = /movie|one second a day|today's second/i;

const look = async page => {
  await page.evaluate(() => new Promise((ok, no) => { const r = indexedDB.open("duoSeconds", 1); r.onupgradeneeded = () => r.result.createObjectStore("clips").put("kept", "x"); r.onsuccess = () => { r.result.close(); ok(); }; r.onerror = no; }));
  for (const t of ["today", "me", "settings"]) { await goTab(page, t); const m = (await main(page)).match(GONE); check(!m, t + " doesn't mention it " + (m || "")); }
  check(!(await page.$('[data-tab="movie"]')), "No Movie tab to tap");
  await page.evaluate(() => { location.hash = "movie"; }); await page.waitForTimeout(200);
  check(await page.evaluate(() => tab) !== "movie" && (await main(page)).length > 50, "An old link to it still shows a normal page");
  await page.evaluate(() => { change(() => { S.off = { movie: 1 }; S.dg = { set: { second: 1 } }; }); featSheet(); });
  check(!GONE.test(await page.textContent("#featSheet")), "It's not in the list of features either"); await page.click("#featSheet .go");
  await page.reload(); await page.waitForFunction(() => window.__store && typeof tab === "string");
  const kept = await page.evaluate(([c, m]) => [window.__store.get(c), window.__store.get(m)], [clip, month]);
  check(kept[0] && kept[0].mt === "video/mp4" && kept[1] && Object.keys(kept[1]).length === 1, "The clips stay in the account");
  check(await page.evaluate(() => new Promise(ok => { const r = indexedDB.open("duoSeconds"); r.onsuccess = () => { const q = r.result.transaction("clips").objectStore("clips").get("x"); q.onsuccess = () => ok(q.result); }; })) === "kept", "and on the device");
};
export default () => group("movie gone", { now: at(24, 13), mine: { subjects }, theirs: {}, extra }, look);
