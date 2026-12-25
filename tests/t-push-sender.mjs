/* The alert sender (push-sender/*.gs) against a fake Google: texts and calls reach the right devices, and never twice. */
import { MIN, setup, runAll } from "./push-people.mjs";
import { check } from "./harness.mjs";
const T = {
  "a text rings every device of the other person, once, without its words": () => {
    const S = setup(); S.text("a", "secret plan"); const L = S.tell("chat");
    check(L.map(x => x.token).join() === "B1,B2" && L[0].title === "Arjun" && L[0].body === "New message", "a text reaches both of Dee's devices and nobody else");
    check(!S.tell("chat").length && !S.tick().length, "the same text is never sent twice");
    S.docs["people/b/private/push"].set = { show: true }; S.tell("set"); S.text("a", "hey"); S.text("a", "you there?");
    check(S.tell("chat")[0].body === "you there? (+1 more)", "words show only when you ask for them");
  },
  "read, muted and study-locked texts": () => {
    const S = setup(); S.text("a", "hi"); S.docs["people/b/parts/chat"].read = S.now; check(!S.tell("chat").length, "already read: silent");
    S.core("b", { mgOn: true, sess: { mg: { text: "essay", at: S.now } }, timer: { cat: "Study", method: "pomo", start: S.now } });
    S.text("a", "lol"); check(!S.tell("chat").length, "study lock: silent"); S.text("a", "call mom", { u: 1 });
    check(/^❗ Important from Arjun/.test(S.tell("chat")[0].title), "study lock: Important still rings");
    S.now += 40 * MIN; S.text("a", "done?"); check(S.tell("chat").length === 2, "rings again once the block is over");
    S.docs["people/b/private/push"].set = { chat: false }; S.tell("set"); S.text("a", "x"); check(!S.tell("chat").length, "texts switched off: silent");
  },
  "send later": () => {
    const S = setup(), C = S.docs["people/a/parts/chat"], x = { id: "later", t: S.now + 5 * MIN, x: "happy birthday" }; C.q = [x];
    check(!S.tell("chat").length, "not before its time"); S.now += 6 * MIN; S.text("a", "normal one");
    check(S.tick()[0].body === "2 new messages", "rings once its time has come, even with the sender's app closed");
    C.q = []; C.m.push(x); check(!S.tell("chat").length, "no repeat when it moves in with the sent texts");
    C.q = [{ id: "l2", t: S.now - 2000, x: "hi" }]; check(S.tell("chat").length === 2, "still rings if a newer text went first");
  },
  calls: () => {
    const S = setup(), P = "people/a/parts/call"; S.docs[P] = { id: "c1", to: "b", st: "ring", sdp: "x" }; S.saved[P] = S.now;
    check(S.tell("call")[0].title === "📞 Arjun is calling", "a call rings"); S.now += 3000; check(!S.tell("call").length, "not twice in the same moment");
    S.now += 8000; S.cache.remove("ring_c1"); check(S.tell("call").length === 2, "keeps ringing while the caller waits");
    S.docs["people/b/parts/call"] = { id: "c1", to: "a", st: "ans" }; S.cache.remove("ring_c1"); check(!S.tell("call").length, "stops when they pick up"); delete S.docs["people/b/parts/call"];
    S.docs[P].re = 1; check(!S.tell("call").length, "rejoining a call doesn't ring"); delete S.docs[P].re;
    S.docs[P].st = "end"; S.cache.remove("ring_c1"); check(!S.tell("call").length, "stops when the call ends");
    S.docs[P].st = "ring"; S.now += 5 * MIN; check(!S.tick().length, "an old ring is ignored");
    S.text("a", "tried to call you 📞 (missed call)", { s: 1 }); check(S.tell("chat")[0].title === "Missed call", "a missed call says so"); S.text("a", "cleared the chat", { s: 1 }); check(!S.tell("chat").length, "other system lines are silent");
  },
};
export default async () => runAll(T);
