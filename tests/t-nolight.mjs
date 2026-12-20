/* Dark themes only: no light theme is offered, and someone still on a removed light theme lands on Ocean instead of a broken page. */
import { openApp, goTab, check } from "./harness.mjs";
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "day" } });
  try {
    check(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()) === "#061626", "A removed light theme (Daylight) falls back to Ocean");
    await goTab(page, "settings");
    const ids = await page.$$eval("[data-act=theme]", b => b.map(x => x.dataset.id));
    check(!ids.some(k => ["day", "sakura", "sage", "champagne", "pearl", "sumi", "tide"].includes(k)), "No light themes in the picker (" + ids.length + " themes)");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
