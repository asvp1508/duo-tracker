/* Phone chat (Dec 21): fills the screen, with the message box and Send right above the keyboard. */
import { openApp, goTab, check } from "./harness.mjs";
import { mine, extra } from "./phone-seed.mjs";
const box = (page, q) => page.evaluate(q => { const e = document.querySelector(q); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, q);


export default async function () {
  let fails = 0;
  const { page, errors, done } = await openApp({ mine, theirs: { ...mine, nick: "Dhiya" }, extra, viewport: { width: 360, height: 740 } });
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("chat", async () => {
    await goTab(page, "chat");
    let b = await box(page, "#chatIn"), nav = await box(page, "#tabs");
    check(b && b.b <= nav.t && nav.b <= 740, "Chat: the message box sits right above the bottom menu");
    await page.click("#chatIn"); await page.setViewportSize({ width: 360, height: 400 }); await page.waitForTimeout(150); /* the keyboard opens */
    check(!(await box(page, "#tabs")), "Typing hides the bottom menu");
    await page.fill("#chatIn", "a long message ".repeat(25)); await page.waitForTimeout(100);
    const go = await box(page, ".chatbar .go"); b = await box(page, "#chatIn");
    check(go && go.b <= 400 && go.r <= 360 && b.t > 0 && b.b <= 400 && b.r <= go.l, "A long message: the box and Send both fit above the keyboard");
    check(await page.evaluate(() => { const l = document.getElementById("chatLog"); return l.scrollHeight - l.scrollTop - l.clientHeight < 3 && scrollY === 0; }), "The newest message stays in view and the page doesn't scroll");
    await page.click(".chatbar .go"); await page.waitForTimeout(300);
    check(await page.evaluate(() => document.activeElement.id === "chatIn" && document.getElementById("chatIn").value === "" && /a long message/.test(document.querySelector("#chatLog .msg.me:last-child").textContent)), "One tap sends, and the keyboard stays open");
    check(await box(page, "#vnBtn") && !(await box(page, ".chatbar .go")), "Empty box shows the mic instead of Send");
    await page.evaluate(() => document.activeElement.blur()); await page.setViewportSize({ width: 360, height: 740 }); await page.waitForTimeout(150);
    check(await box(page, "#tabs"), "The menu comes back when the keyboard closes");
  });
  check(errors.length === 0, "no script errors " + errors.join("\n"));
  await done(); return fails;
}
