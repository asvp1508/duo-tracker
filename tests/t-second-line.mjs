/* Texts also go through the Realtime Database, so they arrive while Firestore is out of reads. (Rules and the real SDK aren't covered here.) */
import { openApp, ME, BUD, goTab, check } from "./harness.mjs";
import { chatDocs } from "./chat-seed.mjs";
import { fakeLine } from "./fake-second-line.mjs";

export default async function () {
  const { page, errors, done } = await openApp({ extra: chatDocs(), theirs: { nick: "Dhiya" } });
  const run = (f, a) => page.evaluate(f, a), texts = () => run(() => chatAll().map(m => m.x)), mine = () => run(u => Object.values(window.__rt.v.texts?.[u] || {}), ME.uid);
  const theirs = x => run(([u, x]) => { ((window.__rt.v.texts ??= {})[u] ??= {})[x.id] = x; window.__rt.tell(); }, [BUD.uid, x]);
  const wait = () => page.waitForTimeout(150);
  try {
    await goTab(page, "chat"); await fakeLine(page); await wait(); const now = Date.now();
    await theirs({ id: "live1", t: now, x: "from the other line" }); await wait();
    check((await texts()).at(-1) === "from the other line", "Their text arrives without Firestore");
    await theirs({ id: "live1", t: now, x: "fixed it", e: now + 1 }); await wait(); check((await texts()).at(-1) === "fixed it", "So does an edit");
    await theirs({ id: "live1", t: now, gone: 1 }); await wait(); check(!(await texts()).includes("fixed it"), "And an unsend");
    await run(() => chatSend("hello there")); await wait();
    const m = (await mine()).find(x => x.x === "hello there"); check(!!m, "Mine goes out on it too");
    check(await run(() => chatAll().filter(m => m.x === "hello there").length === 1), "Shown once, though it came both ways");
    await run(id => unsend(id), m.id); await wait(); check((await mine()).some(x => x.id === m.id && x.gone && !x.x), "Unsending takes the words off this line");
    await run(([u, now]) => { window.__rt.v.read = { [u]: now + 1e6 }; window.__rt.tell(); }, [BUD.uid, now]); await run(() => chatSend("seen?")); await wait();
    check(await run(() => /Seen/.test(chatHTML())), "Seen comes through");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
