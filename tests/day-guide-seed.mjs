/* Someone with a bit of everything the day guide can ask for, and what its card shows ("+" = ticked). */
import { D, subjects } from "./dec-days.mjs";
export const mine = { subjects, skills: [{ id: "k1", name: "Code", days: {} }, { id: "k2", name: "Read", days: {} }], todos: [{ id: "t1", text: "Email teacher", due: D(23), done: false }],
  kq: { n: { [D(22)]: { s: 4, g: "Calm" } } } };
export const rows = page => page.$$eval(".dgcard [data-dg]", L => L.map(e => e.dataset.dg + (e.classList.contains("done") ? "+" : "")).join(" "));
