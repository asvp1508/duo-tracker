/* Infinity collection: ten themes whose background is a live WebGL shader. Each one compiles and draws, the Settings tiles get a real
   frame as their picture, switching away removes the canvas, and the Surprise me "Infinity" pool picks only from them. */
import { openApp, goTab, check } from "./harness.mjs";
const KEYS = "horizon,galaxy,planet,sea,warp,rainglass,ink,silk,geode,kaleido";
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "ocean" } });
  try {
    await goTab(page, "settings");
    const ids = await page.$$eval(".shtiles:not(.odtiles) [data-act=theme]", b => b.map(x => x.dataset.id));
    check(ids.join() === KEYS, "Ten themes in the Infinity row (" + ids + ")");
    const gl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl"));
    for (const k of ids) {
      await page.click(`.shtiles:not(.odtiles) [data-id="${k}"]`); if (gl) await page.waitForSelector("#fx canvas.on"); else await page.waitForTimeout(150);
      const r = await page.evaluate(() => { const L = document.querySelector("#fx"), c = L && L.querySelector("canvas"); let lit = 0;
        if (c) { const x = document.createElement("canvas"); x.width = 40; x.height = 25; const g = x.getContext("2d"); g.drawImage(c, 0, 0, 40, 25); const d = g.getImageData(0, 0, 40, 25).data; for (let i = 0; i < d.length; i += 4) lit = Math.max(lit, d[i] + d[i + 1] + d[i + 2]) }
        return { fx: document.documentElement.dataset.fx, canvases: document.querySelectorAll("#fx canvas").length, lit, bg: L && L.style.background };
      });
      if (gl) check(r.fx === k && r.canvases === 1 && r.lit > 60, k + " draws its shader (brightest pixel " + r.lit + ")");
      else check(r.fx === k && /gradient/.test(r.bg), k + " falls back to its gradient without WebGL");
    }
    check(await page.evaluate(() => Promise.all([...document.querySelectorAll(".shtiles [data-act=theme]")].map(b => fetch("img/themes/" + b.dataset.id + ".webp").then(r => r.ok && b.style.background.includes(b.dataset.id + ".webp")))).then(a => a.every(Boolean))), "Settings tiles show a real frame of each shader");
    if (gl) {
      /* Keeps moving: after the Settings pictures are made, and after the browser takes the GPU context away and gives it back. */
      const snap = () => page.evaluate(() => { const c = document.querySelector("#fx canvas"); if (!c) return "none"; const x = document.createElement("canvas"); x.width = 48; x.height = 30; const g = x.getContext("2d"); g.drawImage(c, 0, 0, 48, 30); return Array.from(g.getImageData(0, 0, 48, 30).data).join() });
      const moving = async () => { const a = await snap(); await page.waitForTimeout(700); const b = await snap(); return a !== "none" && a !== b };
      await page.click(`.shtiles [data-id="galaxy"]`); await page.waitForTimeout(1500);
      check(await page.evaluate(() => document.querySelector("#fx canvas").getContext("webgl").isContextLost() === false) && await moving(), "Background is still live and moving after the Settings pictures are drawn");
      await page.evaluate(() => { const g = document.querySelector("#fx canvas").getContext("webgl").getExtension("WEBGL_lose_context"); g.loseContext(); setTimeout(() => g.restoreContext(), 300) });
      await page.waitForTimeout(1500);
      check(await moving(), "Background comes back and keeps moving after the GPU context is lost and restored");
      const w = await page.evaluate(() => document.querySelector("#fx canvas").width);
      check(w >= 700, "Laptop background starts at a sharp size (" + w + "px wide at 1280)");
    }
    await page.click(`.lwtiles [data-id="code"]`); await page.waitForTimeout(150);
    check(await page.evaluate(() => !document.querySelector("#fx canvas") && document.documentElement.dataset.fx === "code"), "Switching to a CSS theme removes the shader canvas");
    await page.click('.shufb[data-id="infinity"]'); await page.waitForTimeout(150);
    const cur = await page.evaluate(() => document.documentElement.dataset.fx);
    check(KEYS.split(",").includes(cur), "Surprise me \"Infinity\" picks one of the ten (" + cur + ")");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
