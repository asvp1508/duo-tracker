/* See the math (Dec 24): reading equations, building shapes, and the window's spin, stretch and slice. */
import { goTab, check } from "./harness.mjs";
import { at, subjects, group } from "./dec-days.mjs";
const snap = async (page, n) => { if (process.env.SHOTS) { await page.waitForTimeout(1500); await page.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); } };

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 800 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("see the math on a " + name, { now: at(24, 18), mine: { subjects }, viewport }, async page => {
      if (name === "laptop") {
        const v = await page.evaluate(() => [["2x sin y", 3, 1], ["-x^2", 3, 0], ["sin²(x)", 1, 0], ["|x-3||y|", 1, 2], ["x^(1/3)", -8, 0]].map(([t, x, y]) => +m3Read("z=" + t).f(x, y, 0, []).toFixed(4)));
        check(JSON.stringify(v) === JSON.stringify([5.0488, -9, .7081, 4, -2]), "Reads math the way it's written on paper");
        const e = await page.evaluate(() => ["x^2+", "(x", "x=y=z", "x²+y²+z²", "alert(1)=$"].map(t => { try { m3Read(t); return ""; } catch (x) { return x.message; } }));
        check(e.every(Boolean), "Half-typed equations get a plain message");
        const far = await page.evaluate(() => { const F = m3Zero(m3Read("x²+y²+z²=4"), [], ""), M = m3Solid(F, 2.5, 40); let m = 0; for (let i = 0; i < M.P.length; i += 3) m = Math.max(m, Math.abs(Math.hypot(M.P[i], M.P[i + 1], M.P[i + 2]) * 2.5 - 2)); return m; });
        check(far < 1e-3, "Every point of a sphere sits on the sphere");
        check(await page.evaluate(() => { const M = m3Solid(m3Zero(m3Read("y=tan(x)"), [], ""), 5, 60); for (let i = 0; i < M.P.length; i += 3) { const x = M.P[i] * 5; if (Math.abs(Math.tan(x) - M.P[i + 1] * 5) * Math.cos(x) ** 2 > .1) return false; } return true; }), "No fake walls where tan jumps");
      }
      await goTab(page, "study"); await page.click("[data-act=m3Open]"); await page.waitForSelector("#m3 .m3-opts button");
      await snap(page, name + "-ripple");
      const type = async t => { await page.fill("#m3In", t); await page.waitForTimeout(1200); await page.evaluate(() => document.activeElement.blur()); };
      await type("x² + y² + z² = a²"); check(await page.locator(".m3-letters input").count() === 1, "Other letters become sliders");
      await page.click("[data-ex='1']"); await snap(page, name + "-heart");
      const yaw = await page.evaluate(() => m3Now1.s.yaw); await page.mouse.move(200, 400); await page.mouse.down(); await page.mouse.move(260, 410, { steps: 3 }); await page.mouse.up();
      check(await page.evaluate(() => m3Now1.s.yaw) !== yaw, "Dragging spins it");
      await page.click("[data-ex='2']"); await page.click("[data-mode=Slice]"); await page.click("[data-ax='0']");
      const label = await page.textContent(".m3-at"); await page.evaluate(() => { const r = document.querySelector("[data-cut]"); r.value = 640; r.dispatchEvent(new Event("input", { bubbles: true })); });
      check(await page.textContent(".m3-at") !== label, "The slice moves"); await page.evaluate(() => { m3Now1.s.yaw = .5; m3Now1.s.pitch = .35; m3Now1.s.touch(); }); await snap(page, name + "-slice");
      await page.click("[data-ex='3']"); await page.click("[data-mode=Stretch]"); await page.focus(".m3-tips .m3-x"); for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
      const now = await page.textContent(".m3-now"); check(/x\/1\.5/.test(now), now + ": Stretching shows the new equation"); await snap(page, name + "-stretch");
      await page.click("[data-mode=Spin]"); await page.click("[data-ex='5']"); check(await page.getAttribute("[data-spin=x]", "aria-pressed") === "true", "A curve spins into a vase"); await snap(page, name + "-vase");
      if (name === "laptop") { await page.click("[data-ex='4']"); await snap(page, "laptop-gyroid"); }
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Nothing runs off the side");
      await page.keyboard.press("Escape"); check(!await page.$("#m3"), "Escape closes it");
    });
  return fails;
}
