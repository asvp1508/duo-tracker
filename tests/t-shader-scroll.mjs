/* Moving shader backgrounds keep drawing while you scroll (they used to hold still, which looked like the app had frozen), carry on
   from the same moment after a pause, and settle to a steady pace on slow machines. */
import { openApp, check } from "./harness.mjs";
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "tunnel" } });
  try {
    if (!await page.evaluate(() => !!document.createElement("canvas").getContext("webgl"))) return;
    await page.waitForSelector("#fx canvas.on");
    const r = await page.evaluate(async () => {
      const real = glDraw, times = []; glDraw = (G, t) => { times.push(t); real(G, t) };
      const end = performance.now() + 1500; let held = true;
      while (performance.now() < end) { dispatchEvent(new Event("scroll")); held = held && uiBusy(); await new Promise(r => setTimeout(r, 40)) }
      glDraw = real; return { held, n: times.length, jump: Math.max(...times.slice(1).map((t, i) => t - times[i])) };
    });
    check(r.held && r.n >= 4, "Wormhole keeps drawing during a long scroll (" + r.n + " frames in 1.5 s)");
    check(r.jump <= .11, "The scene never skips ahead between two frames (" + r.jump.toFixed(3) + " s at most)");
    /* The pace rules on their own, with made-up refresh times (gap) and drawing cost (ms per million pixels, 0 = browser has no timer). */
    const p = await page.evaluate(() => {
      cancelAnimationFrame(GLX.raf); const keep = { ...GLX }; document.hasFocus = () => true; busyTill = 0;
      const sim = (coarse, gap, cost, n = 3000) => { Object.assign(GLX, glPaceStart(coarse), { cap: 5.2e6, runs: [] }); let t = 1000, d = 0, resizes = 0;
        for (let i = 0; i < n; i++) if (glPace(t += gap, () => resizes++)) { d += i >= n / 2; if (cost) glFit(cost * Math.min(GLX.px, GLX.cap) / 1e6, () => resizes++) }
        return { fps: Math.round(d / (n / 2 * gap / 1000)), px: Math.min(GLX.px, GLX.cap), resizes } };
      const out = { cheap: sim(false, 16.7, 1), dear: sim(false, 16.7, 6), slow: sim(false, 70, 0), saver: sim(false, 33.4, 1), blind: sim(false, 16.7, 0), phone: sim(true, 16.7, 3) };
      Object.assign(GLX, keep); return out;
    });
    check(p.cheap.px === 5.2e6 && p.cheap.fps > 50, "A light theme fills every pixel of a sharp laptop screen at about 60 a second (" + p.cheap.fps + ")");
    check(p.dear.px > 1.4e6 && p.dear.px < 2.4e6 && p.dear.fps >= 28 && p.dear.resizes < 5, "A heavy theme settles on the sharpest size it can hold (" + Math.round(p.dear.px / 1000) + "k pixels, " + p.dear.fps + " a second)");
    check(p.slow.px === 150000, "A struggling laptop draws fewer pixels, down to a quarter of the starting size");
    check(p.saver.px === 5.2e6 && p.saver.fps >= 28, "A 30-a-second battery saver screen stays sharp");
    check(p.blind.px > 2e6, "Without a timer it sharpens step by step (" + Math.round(p.blind.px / 1000) + "k pixels)");
    check(p.phone.px > 1e6 && p.phone.fps <= 32, "Phones get sharp too, but stay at 30 to save battery");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
