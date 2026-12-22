/* Makes the pictures on the Wonders tab (img/wonders/still-*.webp) by opening each real scene with made-up data and drawing one frame.
   Run after changing a scene: node tests/make-wonder-stills.mjs [flute|river|galaxy] */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openApp } from "./harness.mjs";
import { wonderSeed } from "./wonder-seed.mjs";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../img/wonders"), want = process.argv.slice(2);
for (const k of ["flute", "river", "galaxy"].filter(k => !want.length || want.includes(k))) {
  const { page, done } = await openApp({ ...wonderSeed(), viewport: { width: 1280, height: 720 } });
  await page.waitForTimeout(500);
  if (k === "galaxy") { await page.evaluate(() => { reduce = true; galaxyOpen(); }).catch(() => page.evaluate(() => galaxyOpen())); await page.waitForTimeout(6000); await page.evaluate(() => { window.__c = document.querySelector("#galaxy canvas"); }); }
  else {
    await page.evaluate(k => k === "flute" ? fluteOpen() : riverOpen(), k);
    await page.waitForFunction(() => wdNow && wdNow.el.classList.contains("on"), null, { timeout: 60000 });
    await page.evaluate(k => {
      window.requestAnimationFrame = () => 0; const A = wdNow.scene, c = window.__c = document.querySelector(".wonder>canvas"), g = c.getContext("webgl2");
      const keep = () => { window.__u = c.toDataURL("image/webp", .9); };
      if (k === "river") { A.draw(8, .016); return keep(); }
      const a = g.drawArrays, b = g.drawArraysInstanced; g.drawArrays = g.drawArraysInstanced = () => {}; A.P.mute(); A.P.tune(); let t = 0;
      while (t < 10.6) A.draw(t += 1 / 60, 1 / 60); A.lit(1); g.drawArrays = a; g.drawArraysInstanced = b; A.draw(t += 1 / 60, 1 / 60); keep();
    }, k);
  }
  const url = await page.evaluate(() => window.__u || window.__c.toDataURL("image/webp", .9));
  fs.writeFileSync(path.join(out, `still-${k}.webp`), Buffer.from(url.split(",")[1], "base64")); console.log(k); await done();
}
