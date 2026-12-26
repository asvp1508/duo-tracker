/* Krishna collection (four) and Studio collection (six), all one-subject shader themes, and the two live Gold themes. Each compiles and draws, its tile gets a real
   frame as its picture, and the Surprise me "Studio" pool picks only from them. */
import { openApp, goTab, check } from "./harness.mjs";
const KEYS = "marble,relief,pond,opal,flame,sandalwood";
const KRISHNA = "peacockeye,flute,pitambara,kaustubha";
const GOLD = ["liquid", "srigold"];
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "ocean" } });
  try {
    await goTab(page, "settings");
    const ids = await page.$$eval(".sttiles [data-act=theme]", b => b.map(x => x.dataset.id));
    check(ids.join() === KEYS, "Six themes in the Studio row (" + ids + ")");
    const kr = await page.$$eval(".krtiles [data-act=theme]", b => b.map(x => x.dataset.id));
    check(kr.join() === KRISHNA, "Four themes in the Krishna row (" + kr + ")");
    const gl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl"));
    for (const k of [...ids, ...kr, ...GOLD]) {
      await page.click(`.fxtiles [data-id="${k}"]`); if (gl) await page.waitForSelector("#fx canvas.on"); else await page.waitForTimeout(150);
      const r = await page.evaluate(() => { const L = document.querySelector("#fx"), c = L && L.querySelector("canvas"); let lit = 0;
        if (c) { const x = document.createElement("canvas"); x.width = 40; x.height = 25; const g = x.getContext("2d"); g.drawImage(c, 0, 0, 40, 25); const d = g.getImageData(0, 0, 40, 25).data; for (let i = 0; i < d.length; i += 4) lit = Math.max(lit, d[i] + d[i + 1] + d[i + 2]) }
        return { fx: document.documentElement.dataset.fx, canvases: document.querySelectorAll("#fx canvas").length, lit, bg: L && L.style.background, name: document.querySelector(".fxtiles [aria-pressed=true] b")?.textContent };
      });
      if (gl) check(r.fx === k && r.canvases === 1 && r.lit > 60, k + " draws its shader (brightest pixel " + r.lit + ")");
      else check(r.fx === k && /gradient/.test(r.bg), k + " falls back to its gradient without WebGL");
    }
    check(await page.evaluate(() => Promise.all([...document.querySelectorAll(".sttiles [data-act=theme], .krtiles [data-act=theme]")].map(b => fetch("img/themes/" + b.dataset.id + ".webp").then(r => r.ok && b.style.background.includes(b.dataset.id + ".webp")))).then(a => a.every(Boolean))), "Studio and Krishna tiles show a real frame of each shader");
    await page.click('.shufb[data-id="studio"]'); await page.waitForTimeout(150);
    const cur = await page.evaluate(() => document.documentElement.dataset.fx);
    check(KEYS.split(",").includes(cur), "Surprise me \"Studio\" picks one of the six (" + cur + ")");
    await page.click('.shufb[data-id="krishna"]'); await page.waitForTimeout(150);
    const kc = await page.evaluate(() => document.documentElement.dataset.fx);
    check(KRISHNA.split(",").includes(kc), "Surprise me \"Krishna\" picks one of the four (" + kc + ")");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
