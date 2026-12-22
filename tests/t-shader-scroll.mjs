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
    /* The pace rules on their own, with made-up refresh times. */
    const p = await page.evaluate(() => {
      cancelAnimationFrame(GLX.raf); const keep = { ...GLX }, busy = uiBusy; document.hasFocus = () => true;
      const sim = (coarse, gap, n) => { Object.assign(GLX, glPaceStart(coarse), { scale: 1 }); let t = 1000, d = 0; for (let i = 0; i < n; i++) if (glPace(t += gap, () => {})) d++; return { fps: Math.round(d / (n * gap / 1000)), step: GLX.step, scale: GLX.scale } };
      busyTill = 0; const out = { fast: sim(false, 16.7, 1200), slow: sim(false, 70, 1200), saver: sim(false, 33.4, 1200), phone: sim(true, 16.7, 1200) };
      Object.assign(GLX, keep); return out;
    });
    check(p.fast.step === 15 && p.fast.fps > 50, "A laptop that keeps up gets about 60 frames a second (" + p.fast.fps + ")");
    check(p.slow.scale === .5, "A struggling laptop draws fewer pixels, down to half");
    check(p.saver.scale === 1 && p.saver.fps >= 28, "A 30-a-second battery saver screen stays sharp");
    check(p.phone.step === 31, "Phones stay at 30 to save battery");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
