/* Shared by the Dec 24 feature tests: December 2026 dates, screenshots (SHOTS=folder) and one app per group of checks. */
import { openApp, check } from "./harness.mjs";
export const at = (d, h, m = 0) => new Date(2026, 11, d, h, m, 7).getTime();
export const D = d => "2026-12-" + String(d).padStart(2, "0");
export const subjects = [{ id: "s1", name: "Calculus", color: "#4f8cff" }];
export const main = page => page.textContent("#main");
export const shot = (page, n) => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${n}.png`, fullPage: true }) : null;

/* opens the app, runs the checks, closes it; gives back how many groups failed */
export async function group(name, opts, fn) {
  let a;
  try { a = await openApp(opts); await fn(a.page); check(!a.errors.length, name + ": no script errors " + a.errors.join("\n")); return 0; }
  catch (e) { console.log("  " + name + ": " + e.message); return 1; }
  finally { if (a) await a.done(); }
}
