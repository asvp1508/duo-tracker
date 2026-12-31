/* Chat: Copy page. The movie app reads this text, so the format is checked letter by letter. */
import fs from "node:fs";
import { openApp, goTab, check } from "./harness.mjs";
import { at, WANT, copyDocs } from "./copy-seed.mjs";
export default async function () {
  const { page, errors, done } = await openApp({ extra: copyDocs(), mine: { nick: "Arjun" }, theirs: { nick: "Dhiya" }, now: at(30, 13, 0), viewport: { width: 375, height: 740 } });
  const copied = async () => { await page.evaluate(() => { window.__cp = null; }); await page.click("[data-act=ctxCopy]"); await page.waitForFunction(() => window.__cp !== null); return page.evaluate(() => window.__cp); };
  const open = async () => { await page.click("[data-act=chatPanel]"); await page.click('.cptabs [data-id="copy"]'); };
  try {
    await page.evaluate(() => { Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async t => { window.__cp = t; } } }); });
    await goTab(page, "chat"); await open();
    const all = await copied(); check(all === WANT, "Everything copies in the agreed format" + (all === WANT ? "" : "\n" + all));
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    check(await page.evaluate(() => { const f = document.querySelector(".csheet form"); return f.scrollWidth <= f.clientWidth && [...document.querySelectorAll(".cptabs button,.ctxgo button")].every(b => b.scrollWidth <= b.clientWidth); }), "Tabs and buttons fit on a phone");

    await page.click('[data-act=ctxDay][data-id="2026-12-28"]'); await page.click('[data-act=ctxDay][data-id="2026-12-29"]');
    check(await copied() === WANT.slice(WANT.indexOf("2026-12-30")), "Only the picked days copy");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click("[data-act=ctxSave]")]);
    check(dl.suggestedFilename() === "duo-texts-2026-12-30.txt" && fs.readFileSync(await dl.path(), "utf8") === WANT.slice(WANT.indexOf("2026-12-30")), "Save gives a .txt with the same words");
    await page.click("[data-act=ctxAll]"); await page.click("[data-act=ctxAll]"); check(await page.isDisabled("[data-act=ctxCopy]") && await page.isDisabled("[data-act=ctxSave]"), "No days picked: nothing to copy");

    await page.evaluate(() => { const mm = window.matchMedia; window.matchMedia = q => /coarse/.test(q) ? { matches: true } : mm.call(window, q); navigator.canShare = () => true; navigator.share = async o => { window.__sh = [o.files[0].name, await o.files[0].text()]; }; });
    await page.click("[data-act=ctxAll]"); await page.click("[data-act=ctxSave]"); await page.waitForFunction(() => window.__sh);
    check(await page.evaluate(w => window.__sh[0] === "duo-texts-2026-12-28-to-2026-12-30.txt" && window.__sh[1] === w, WANT), "A phone gets the share sheet with the whole file");
    await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error("no"); }; document.execCommand = c => { window.__old = [c, document.activeElement.value]; return true; }; });
    await page.click("[data-act=ctxCopy]"); check(await page.evaluate(w => window.__old[0] === "copy" && window.__old[1] === w, WANT), "If the browser refuses, the older way copies the same words");

    check(!/Duo keeps only/.test(await page.textContent("#cpBody")), "No warning while nothing is missing");
    const n = await page.evaluate(t => { CHAT.uBud.m = [...Array(800)].map((_, i) => ({ id: "z" + i, t: t + i * 6e4, x: "text " + i })); ACT.chatPanel("copy"); return ctxText(ctxDays()).split("\n").filter(l => /Dhiya: text/.test(l)).length; }, at(29, 1, 0));
    check(n === 800 && /Dhiya’s start .*29.* at 1:00 AM/.test(await page.textContent("#cpBody")), "A full side copies whole and says where it starts");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
