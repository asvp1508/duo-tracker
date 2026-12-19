/* Runs every test: the smoke test plus each tests/t-*.mjs feature test (each exports default async () => fails). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { smoke } from "./smoke.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const only = process.argv[2];
let fails = 0;
if (!only || only === "smoke") { console.log("smoke"); fails += await smoke(); }
for (const f of fs.readdirSync(dir).filter(f => /^t-.*\.mjs$/.test(f)).sort()) {
  if (only && !f.includes(only)) continue;
  console.log(f.replace(/^t-|\.mjs$/g, ""));
  try { fails += (await (await import(path.join(dir, f))).default()) || 0; }
  catch (e) { fails++; console.log("  " + (e.stack || e.message)); }
}
console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
