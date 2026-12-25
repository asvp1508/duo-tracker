/* How a write changes a doc in the fake Firestore: deletes, server times, arrayUnion / arrayRemove, and merges that go into
   nested maps like the real one. Served before firebase-stub-store.js. */
window.__stubMerge = ({ DEL, STAMP, ts }) => {
  const plain = v => !!v && Object.getPrototypeOf(v) === Object.prototype && typeof v.toMillis !== "function" && !("__b" in v);
  const same = v => plain(v) ? JSON.stringify(Object.entries(v).sort()) : JSON.stringify(v);
  const clean = (o, prev) => {
    const out = { ...(prev || {}) };
    for (const [k, v] of Object.entries(o)) {
      if (v === DEL) delete out[k];
      else if (v === STAMP) out[k] = ts(Date.now());
      else if (v && v.__union) out[k] = [...new Set([...(out[k] || []), ...v.__union])];
      else if (v && v.__remove) { const gone = v.__remove.map(same); out[k] = (out[k] || []).filter(x => !gone.includes(same(x))); }
      else if (plain(v)) out[k] = clean(v, plain(out[k]) ? out[k] : null); /* a merge goes into nested maps, like the real one */
      else out[k] = v;
    }
    return out;
  };
  return clean;
};
