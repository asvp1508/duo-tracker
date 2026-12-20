/* Infinity collection: ten themes whose background is a live WebGL shader. Each one compiles and draws, the Settings tiles get a real
   frame as their picture, switching away removes the canvas, and the Surprise me "Infinity" pool picks only from them. */
import { openApp, goTab, check } from "./harness.mjs";
const KEYS = "horizon,galaxy,planet,sea,warp,rainglass,ink,silk,geode,kaleido";
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "ocean" } });
  try {
    await goTab(page, "settings");
    const ids = await page.$$eval(".shtiles [data-act=theme]", b => b.map(x => x.dataset.id));
    check(ids.join() === KEYS, "Ten themes in the Infinity row (" + ids + ")");
    const gl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl"));
    for (const k of ids) {
      await page.click(`.shtiles [data-id="${k}"]`); await page.waitForTimeout(150);
      const r = await page.evaluate(() => { const L = document.querySelector("#fx"), c = L && L.querySelector("canvas"); let lit = 0;
        if (c) { const x = document.createElement("canvas"); x.width = 40; x.height = 25; const g = x.getContext("2d"); g.drawImage(c, 0, 0, 40, 25); const d = g.getImageData(0, 0, 40, 25).data; for (let i = 0; i < d.length; i += 4) lit = Math.max(lit, d[i] + d[i + 1] + d[i + 2]) }
        return { fx: document.documentElement.dataset.fx, canvases: document.querySelectorAll("#fx canvas").length, lit, bg: L && L.style.background };
      });
      if (gl) check(r.fx === k && r.canvases === 1 && r.lit > 60, k + " draws its shader (brightest pixel " + r.lit + ")");
      else check(r.fx === k && /gradient/.test(r.bg), k + " falls back to its gradient without WebGL");
    }
    if (gl) check(await page.evaluate(() => [...document.querySelectorAll(".shtiles [data-act=theme]")].every(b => /url\("?data:image\/jpeg/.test(b.style.backgroundImage))), "Settings tiles show a real frame of each shader");
    await page.click(`.fxtiles:not(.shtiles):not(.lwtiles) [data-id="nebula"]`); await page.waitForTimeout(150);
    check(await page.evaluate(() => !document.querySelector("#fx canvas") && document.documentElement.dataset.fx === "nebula"), "Switching to a CSS theme removes the shader canvas");
    await page.click('.shufb[data-id="infinity"]'); await page.waitForTimeout(150);
    const cur = await page.evaluate(() => document.documentElement.dataset.fx);
    check(KEYS.split(",").includes(cur), "Surprise me \"Infinity\" picks one of the ten (" + cur + ")");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
