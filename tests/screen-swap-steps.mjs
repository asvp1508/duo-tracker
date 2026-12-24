/* Shared by the two screen time swap tests: a sample goal and the clicks they both make */
export const goals = [{ id: "g1", title: "Bench 80", cur: 60, target: 80, unit: "kg", due: "" }];
export const click = async (p, s) => { await p.click(s); await p.waitForTimeout(200); };
export const save = async (p, h, m, form = ".sclog") => { await p.fill(form + ' [name="h"]', String(h)); await p.fill(form + ' [name="m"]', String(m)); await click(p, form + " button.go"); };
export const scr = p => p.evaluate(() => S.scr);
export const cur = (p, t) => p.evaluate(t => S.goals.find(g => g.title === t).cur, t);
export const sizes = [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]];
