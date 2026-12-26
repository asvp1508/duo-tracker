/* Chat: a text whose connection is dead goes out as a web request, and one that landed late says when it arrived */
import { openApp, goTab, check } from "./harness.mjs";
import { chatDocs, budChat } from "./chat-seed.mjs";
const text = (page, id) => page.evaluate(i => (document.querySelector(`[data-mid="${i}"] .mt`) || {}).textContent || "", id);

export default async function () {
  const { page, errors, done } = await openApp({ extra: chatDocs(), theirs: { nick: "Dhiya" } });
  const send = async t => { await page.fill("#chatIn", t); await page.click(".chatbar .go"); await page.waitForTimeout(80); return page.evaluate(() => chatAll().at(-1).id); };
  const posts = []; let ok = false;
  await page.route(/firestore\.googleapis\.com/, r => { posts.push(r.request().postDataJSON()); return ok ? r.fulfill({ json: {} }) : r.abort(); });
  try {
    await goTab(page, "chat"); await page.evaluate(() => { dlTok = "tok"; });
    const a = await send("quick one"); await page.waitForTimeout(100);
    check(await page.evaluate(i => UNSENT.size === 0 && arrivedAt(i) > 0, a) && !/arrived|deliver/.test(await text(page, a)), "A text that goes straight through shows just its time");
    await page.evaluate(() => { const real = db.doc; window.__hold = []; db.doc = p => ({ ...real(p), set: (d, o) => /chat$/.test(p) ? new Promise(y => window.__hold.push(() => real(p).set(d, o).then(y))) : real(p).set(d, o) }); });
    const b = await send("locked my phone");
    await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); delete document.visibilityState; });
    await page.waitForTimeout(100); const w = posts[0].writes[0];
    check(posts.length === 1 && w.updateTransforms[0].appendMissingElements.values[0].mapValue.fields.id.stringValue === b, "Hiding the app sends what's still waiting");
    await page.waitForTimeout(6300); check(/Not delivered yet/.test(await text(page, b)) && posts.length === 2, "Still waiting after a few seconds: it says so and tries again");
    ok = true; await page.waitForTimeout(6200); check(!/Not delivered/.test(await text(page, b)), "Through by web request: the warning goes");
    const n = posts.length; await page.waitForTimeout(6200); check(posts.length === n, "And it stops trying");
    await page.evaluate(() => { window.__hold.forEach(f => f()); }); await page.waitForTimeout(200);
    check(await page.evaluate(i => !UNSENT.size && chatAll().filter(m => m.id === i).length === 1, b), "The normal way catching up doesn't double it");

    await budChat(page, (c, now) => ({ m: [...c.m, { id: "late", t: now - 31 * 6e4, x: "sent a while ago" }, { id: "web", t: now - 31 * 6e4, x: "went by web" }],
      la: { late: window.__stubDb.ts(now), web: window.__stubDb.ts(now) }, lr: { web: window.__stubDb.ts(now - 31 * 6e4 + 900) } }), Date.now());
    await page.waitForTimeout(200);
    check(/ · arrived \d+:\d\d/.test(await text(page, "late")), "My duo's late text says when it arrived");
    check(!/arrived/.test(await text(page, "web")), "The earlier of the two server times counts");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
