/* The features have to get along: every script shares one global scope, so two files must never use the same name,
   and two shortcuts can't share a key. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openApp, goTab, check } from "./harness.mjs";

const js = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../js");
const names = src => [...src.matchAll(/^(?:async )?(?:function\*?|const|let|var|class) +([\w$]+)(?! +\w)\b/gm)].map(m => m[1]);

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };
  const files = ["load.js", "krishna/files.js", "skills/files.js"].flatMap(f => [...fs.readFileSync(path.join(js, f), "utf8").matchAll(/^"([^"]+)"/gm)].map(m => m[1]));

  await run("names", async () => {
    const at = {}, twice = [];
    for (const f of files) for (const n of names(fs.readFileSync(path.join(js, f + ".js"), "utf8"))) {
      if (at[n] && at[n] !== f) twice.push(`${n} (${at[n]}, ${f})`); at[n] = f; }
    check(files.length === new Set(files).size, "No script is listed twice in js/load.js");
    check(!twice.length, "No two files use the same name " + twice.join(", "));
  });
  const { page, errors, done } = await openApp({});
  await run("keys", async () => {
    const twice = await page.evaluate(() => KEYS.map(k => k[0]).filter((k, i, a) => a.indexOf(k) !== i));
    check(!twice.length, "Every keyboard shortcut has its own key " + twice);
  });
  await run("errors", async () => { await goTab(page, "study"); await page.waitForTimeout(300); check(!errors.length, "no script errors " + errors.join("\n")); });
  await done(); return fails;
}
