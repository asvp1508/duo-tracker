/* Opens the app with hand control on and a pretend hand model. show(hand, ...) puts hands in front of the camera. */
import { openApp } from "./harness.mjs";

export async function openHands() {
  const { page, errors, done } = await openApp({});
  await page.context().grantPermissions(["camera", "microphone"]);
  await page.evaluate(() => { hgTracker = async () => ({ away: true, see: async () => window.__H || [], close() { window.__closed = true; } }); });
  const show = (...H) => page.evaluate(H => { window.__H = H; }, H), wait = ms => page.waitForTimeout(ms);
  const move = async (f, n = 8, ms = 40) => { for (let i = 0; i <= n; i++) { await show(...f(i / n)); await wait(ms); } };
  const gone = async () => { await show(); await wait(900); };
  const start = async () => { await page.keyboard.press("h"); await page.waitForFunction(() => HG && HG.tr && HG.st); };
  return { page, errors, done, show, wait, move, gone, start, E: f => page.evaluate(f) };
}
