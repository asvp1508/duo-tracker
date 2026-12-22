/* Makes img/themes/<theme>.webp, the picture each shader theme shows in Settings. Run it after adding or changing a shader:
   node make-theme-pictures.mjs [theme ...]   (no names = all of them) */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openApp } from "./harness.mjs";
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../img/themes");
fs.mkdirSync(dir, { recursive: true });
const { page, done } = await openApp();
const names = process.argv.slice(2).length ? process.argv.slice(2) : await page.evaluate(() => Object.keys(GLS));
for (const k of names) {
  const url = await page.evaluate(k => { const cv = document.createElement("canvas"); cv.width = 480; cv.height = 300; const G = glLink(glMake(cv, GLS[k].f)); glDraw(G, 40 + [...k].length * 3.7); return cv.toDataURL("image/webp", .86); }, k);
  fs.writeFileSync(path.join(dir, k + ".webp"), Buffer.from(url.split(",")[1], "base64"));
  console.log(k);
}
await done();
