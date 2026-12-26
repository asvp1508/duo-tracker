/* A stand-in for the "hey Duo" listener. The mic, the pieces of sound and the handover are real (the browser's test beep).
   window.__hear(scores) = how sure the listener is, piece by piece; __w counts downloads, pieces heard and open mics. */
export const fakeEar = page => page.evaluate(() => {
  const w = window.__w = { gets: 0, bits: 0, open: new Set() }, ear = { postMessage: m => { if (m === "clear") return; w.bits++; ear.onmessage({ data: { score: 0 } }); } };
  let got = null; wkEar = async on => { if (!got) { got = ear; w.gets++; if (on) on(1); } if (w.fail) { got = null; throw new Error("download 503"); } return got; };
  const real = HW.realMic; HW.realMic = async c => { if (w.block) throw new DOMException("no", "NotAllowedError"); const s = await real(c); w.open.add(s); return s; };
  w.live = () => [...w.open].filter(s => s.getTracks().some(t => t.readyState === "live")).length;
  window.__hear = (...L) => (L.length ? L : [.9, .9]).forEach(p => ear.onmessage({ data: { score: p } }));
});
