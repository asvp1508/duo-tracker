/* Keeps the fake Firestore across reloads in the same test tab, like the real one does: every write is saved to
   sessionStorage, and a reload starts from that instead of the seed. Served before firebase-stub-store.js. */
window.__stubKeep = (() => {
  const K = "__stubDocs";
  const bytes = a => ({ __b: a, toUint8Array: () => new Uint8Array(a) }); /* Firestore's Blob */
  const back = ts => (k, v) => v && typeof v === "object" ? "__ts" in v ? ts(v.__ts) : "__b" in v ? bytes(v.__b) : v : v;
  const out = (k, v) => v && typeof v === "object" && typeof v.toMillis === "function" ? { __ts: v.toMillis() } : v;
  return {
    bytes,
    load(seedDocs, ts) {
      try {
        const s = sessionStorage.getItem(K);
        if (s) return JSON.parse(s, back(ts));
      } catch (e) {}
      return Object.entries(seedDocs || {});
    },
    save(store) { try { sessionStorage.setItem(K, JSON.stringify([...store], out)); } catch (e) {} },
  };
})();
