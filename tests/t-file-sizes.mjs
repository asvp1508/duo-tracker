/* CLAUDE.md rule 1: every file in the repo stays at 600 words or less, split by purpose when one grows. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "./harness.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEXT = /\.(js|mjs|cjs|css|html|md|gs|rules|json|yml|yaml|webmanifest|txt)$/;
const SKIP = new Set([".git", "node_modules", "package-lock.json"]);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
  SKIP.has(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : TEXT.test(e.name) ? [path.join(d, e.name)] : []);

export default async function () {
  const words = f => fs.readFileSync(f, "utf8").split(/\s+/).filter(Boolean).length;
  const big = walk(root).map(f => [path.relative(root, f), words(f)]).filter(([, w]) => w > 600);
  try { check(!big.length, "Every file is 600 words or less" + big.map(([f, w]) => `\n    ${f}: ${w} words`).join("")); return 0; }
  catch (e) { console.log("  " + e.message); return 1; }
}
