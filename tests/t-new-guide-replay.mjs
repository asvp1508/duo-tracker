/* The new features guide can be played again from the bell, on any device, even when everything is ticked or hidden. */
import { openApp, check } from "./harness.mjs";
const mine = { subjects: [{ id: "s1", name: "Calculus", color: "#4f8cff" }] };
const PHONE = { width: 390, height: 844 };

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("all seen", async () => {
    const { page, errors, done } = await openApp({ mine });
    await page.evaluate(() => { S.newSeen = Object.fromEntries(NF_ALL.map(x => [x[0], 1])); render(); });
    await page.click("#bell"); await page.click('#notif [data-act="nfOpen"]');
    await page.screenshot({ path: "/tmp/nf-again.png" });
    await page.click("#newsSheet [data-replay]");
    check(await page.evaluate(() => NF === NF_ALL[0] && nfCount() === 1 && !!nfSpot()), "The bell plays it again from the start");
    await page.click("#nfBox .go"); await page.click('#nfBox [data-act="newsGo"]'); await page.click("#newsSheet [data-next]");
    check(await page.evaluate(() => NF === NF_ALL[2]), "Keep going carries on with the replay");
    check(!errors.length, "no script errors " + errors.join("\n")); await done();
  });
  await run("another device", async () => {
    const { page, done } = await openApp({ mine: { ...mine, newSeen: { five: 1, lapse: 1 }, newOff: 1 }, viewport: PHONE });
    await page.click("#bell"); await page.screenshot({ path: "/tmp/nf-bell.png" }); await page.click('#notif [data-act="nfOpen"]'); await page.click("#newsSheet [data-replay]");
    check(await page.evaluate(() => NF === NF_ALL[0]), "Seen partly on a laptop and hidden, it still plays from the start on a phone"); await done();
  });
  return fails;
}
