/* A made-up senior with four courses, two of them in the course plan, plus helpers for the GPA tests. */
import { at, subjects } from "./dec-days.mjs";
import { goTab } from "./harness.mjs";
export const course = (id, name, score, extra) => ({ id, name, subjectId: "", mode: "points", target: 90, cats: [], items: score == null ? [] : [{ id: id + "i", name: "Test", catId: "", max: 100, exp: "", score }], ...extra });
export const seed = () => ({ subjects, college: { year: "12", plan: [{ id: "p1", year: "12", name: "Physics", level: "Honors" }, { id: "p2", year: "12", name: "AP Gov", level: "AP" }] },
  grades: { courses: [course("c1", "AP Calc BC", 94), course("c2", "English 12", 84), course("c3", "Physics", 91), course("c4", "Art")] } });
export const nums = page => page.$$eval(".gpnums b", b => b.map(x => x.textContent).join(" "));
export const near = (a, b) => Math.abs(a - b) < 1e-9;
export const pick = async (page, sel, v) => { await page.selectOption(sel, v); await page.waitForTimeout(60); };
export const type = async (page, sel, v) => { await page.fill(sel, v); await page.press(sel, "Tab"); await page.waitForTimeout(60); };
export const opts = viewport => ({ now: at(24, 13), viewport, mine: seed(), theirs: { grades: { courses: [course("b1", "Bio", 90)] } } });
export const SIZES = [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]];
export async function openGpa(page, n) { page.on("dialog", d => d.accept()); await goTab(page, "grades"); if (n === "phone") await page.click('.phtabs button:text-is("GPA")'); }
