/* A believable conversation for the chat tests: both people's docs, with n older texts in front. */
import { ME, BUD } from "./seed.mjs";
export const chatDocs = ({ mine = {}, theirs = {}, old = 0, last = 6e4 } = {}) => {
  const now = Date.now(), t = i => now - last - (12 - i) * 6e4;
  const pad = who => [...Array(old)].map((_, i) => ({ id: who + "old" + i, t: now - 864e5 - (old - i) * 9e4 - (who === "a" ? 0 : 3e4), x: (who === "a" ? "note " : "reply ") + i }));
  return {
    [`people/${ME.uid}/parts/chat`]: { json: "[]", read: now, m: [...pad("a"), { id: "m1", t: t(1), x: "did you finish the lab?" }, { id: "m2", t: t(4), x: "ok i'll bring the calculator" }], ...mine },
    [`people/${BUD.uid}/parts/chat`]: { json: "[]", read: now, m: [...pad("b"), { id: "b1", t: t(2), x: "almost, one graph left" }, { id: "b2", t: t(3), x: "library at 4? the address is 12 Main St" }, { id: "b3", t: t(5), x: "perfect see you there" }], ...theirs },
  };
};
/* open Chat, and read what the app saved for me */
export const myChat = page => page.evaluate(() => { const d = window.__store.get("people/uMe/parts/chat"); return JSON.parse(JSON.stringify(d)); });
export const budChat = (page, f, arg) => page.evaluate(([src, a]) => { const r = window.__stubDb.docRef("people/uBud/parts/chat"), d = window.__store.get("people/uBud/parts/chat"); return r.set((0, eval)("(" + src + ")")(d, a), { merge: true }); }, [f.toString(), arg]);
