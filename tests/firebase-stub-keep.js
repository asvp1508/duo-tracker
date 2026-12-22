/* Keeps the fake Firestore across reloads in the same test tab, like the real one does: every write is saved to
   sessionStorage, and a reload starts from that instead of the seed. Served before firebase-stub-store.js. */
window.__stubKeep = (() => {
  const K = "__stubDocs";
  const out = (k, v) => v && typeof v === "object" && typeof v.toMillis === "function" ? { __ts: v.toMillis() } : v;
  return {
    load(seedDocs, ts) {
      try {
        const s = sessionStorage.getItem(K);
        if (s) return JSON.parse(s, (k, v) => v && typeof v === "object" && "__ts" in v ? ts(v.__ts) : v);
      } catch (e) {}
      return Object.entries(seedDocs || {});
    },
    save(store) { try { sessionStorage.setItem(K, JSON.stringify([...store], out)); } catch (e) {} },
  };
})();
