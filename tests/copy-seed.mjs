/* A made-up chat with one of everything, and the exact text the Copy page should make of it. */
import { chatDocs } from "./chat-seed.mjs";
export const at = (d, h, m) => new Date(2026, 11, d, h, m).getTime();
export const WANT = `2026-12-28
[11:58 PM] Dhiya: you up?

2026-12-29
[12:04 AM] Arjun: yes
  two lines
  
  and a gap
[12:05 AM] Dhiya: [photo] look at this
[12:06 AM] Arjun: [sticker]
[12:07 AM] Dhiya: [voice note]
[12:08 AM] Arjun: [gif]

2026-12-30
[12:00 PM] Dhiya: <b>noon</b> https://a.com/x
`;

export const copyDocs = () => chatDocs({
    mine: { clr: at(27, 9, 0), ux: ["gone"], m: [{ id: "old", t: at(26, 9, 0), x: "cleared" }, { id: "a1", t: at(29, 0, 4), x: "yes\r\ntwo lines\n\nand a gap" }, { id: "a2", t: at(29, 0, 6), x: "🔥", sk: "1f525" }, { id: "a3", t: at(29, 0, 8), x: "", g: { u: "https://media.giphy.com/media/abc/giphy.gif", w: 4, h: 3 } }, { id: "a4", t: at(29, 0, 9), x: "tried to call you", s: 1 }], q: [{ id: "q1", t: at(31, 20, 0), x: "for later" }] },
    theirs: { m: [{ id: "b1", t: at(28, 23, 58), x: "you up?" }, { id: "b2", t: at(29, 0, 5), x: "look at this", i: { w: 4, h: 3 } }, { id: "b3", t: at(29, 0, 7), x: "", v: { id: "vv", d: 3000 } }, { id: "b4", t: at(30, 12, 0), x: "<b>noon</b> https://a.com/x" }] } });
