/* Runs every test: the smoke test plus each tests/t-*.mjs feature test (each exports default async () => fails).
   SHARD=2/4 runs only the second quarter of the files, so GitHub can split them over four machines; the smoke test is in the first. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { smoke } from "./smoke.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const only = process.argv[2];
const [part, parts] = (process.env.SHARD || "1/1").split("/").map(Number);
let fails = 0;
if (only ? only === "smoke" : part === 1) { console.log("smoke"); fails += await smoke(); }
for (const [i, f] of fs.readdirSync(dir).filter(f => /^t-.*\.mjs$/.test(f)).sort().entries()) {
  if (i % parts !== part - 1) continue;
  if (only && !f.includes(only)) continue;
  console.log(f.replace(/^t-|\.mjs$/g, ""));
  try { fails += (await (await import(path.join(dir, f))).default()) || 0; }
  catch (e) { fails++; console.log("  " + (e.stack || e.message)); }
}
console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
