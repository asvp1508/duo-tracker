/* In-memory stand-in for the Firebase compat SDK, used only by the tests in this folder.
   The test page sets window.__SEED = {me:{uid,email,name}, docs:{"people/u1":{...}, "people/u1/parts/core":{json:"..."}}}
   before this file loads. Writes land in the same store, and onSnapshot listeners fire on every change.
   firebase-stub.js builds window.firebase on top of it. */
(() => {
  const seed = window.__SEED || {};
  const user = seed.me ? { uid: seed.me.uid, email: seed.me.email, displayName: seed.me.name, photoURL: "", emailVerified: true } : null;
  const ts = ms => ({ toMillis: () => ms, toDate: () => new Date(ms), seconds: Math.floor(ms / 1e3) });
  const store = new Map(window.__stubKeep.load(seed.docs, ts));
  const DEL = { __del: true }, STAMP = { __stamp: true };
  const listeners = new Set();
  const clean = (o, prev) => {
    const out = { ...(prev || {}) };
    for (const [k, v] of Object.entries(o)) {
      if (v === DEL) delete out[k];
      else if (v === STAMP) out[k] = ts(Date.now());
      else if (v && v.__union) out[k] = [...new Set([...(out[k] || []), ...v.__union])];
      else out[k] = v;
    }
    return out;
  };
  const parentOf = p => p.split("/").slice(0, -1).join("/");
  const snapDoc = (p) => ({ id: p.split("/").pop(), exists: store.has(p), data: () => store.get(p), ref: docRef(p), metadata: { hasPendingWrites: false, fromCache: false } });
  const changed = (p) => { window.__writes.push(p); window.__stubKeep.save(store); setTimeout(() => listeners.forEach(l => l(p)), 0); };
  window.__writes = [];
  window.__store = store;
  function docRef(p) {
    return {
      id: p.split("/").pop(), path: p,
      async set(d, o) { store.set(p, clean(d, o && o.merge ? store.get(p) : null)); changed(p); },
      async update(d) { store.set(p, clean(d, store.get(p))); changed(p); },
      async delete() { store.delete(p); changed(p); },
      async get() { return snapDoc(p); },
      onSnapshot(a, b) {
        const cb = typeof a === "function" ? a : b;
        const fire = () => cb(snapDoc(p));
        const l = q => { if (q === p) fire(); };
        listeners.add(l); setTimeout(fire, 0); return () => listeners.delete(l);
      },
      collection: c => coll(p + "/" + c),
    };
  }
  const OPS = { "<": (a, b) => a<b, ">=": (a, b) => a>=b };
  function coll(path, ids = []) { /* ids: name ranges, the only where() followed */
    const docsNow = () => [...store.keys()].filter(k => parentOf(k) === path && ids.every(([o, v]) => OPS[o](k.split("/").pop(), v))).sort().map(snapDoc);
    const q = {
      path,
      doc: id => docRef(path + "/" + (id || Math.random().toString(36).slice(2))),
      async add(d) { const r = docRef(path + "/" + Math.random().toString(36).slice(2)); await r.set(d); return r; },
      async get() { const docs = docsNow(); return { docs, empty: !docs.length, size: docs.length, forEach: f => docs.forEach(f), metadata: { fromCache: false } }; },
      onSnapshot(a, b) {
        const cb = typeof a === "function" ? a : b;
        let prev = new Map();
        const fire = () => {
          const docs = docsNow(), now = new Map(docs.map(d => [d.id, JSON.stringify(d.data())]));
          const ch = [];
          now.forEach((v, id) => { if (prev.get(id) !== v) ch.push({ type: prev.has(id) ? "modified" : "added", doc: docs.find(d => d.id === id) }); });
          prev.forEach((v, id) => { if (!now.has(id)) ch.push({ type: "removed", doc: { id, data: () => ({}) } }); });
          prev = now;
          cb({ docs, empty: !docs.length, size: docs.length, forEach: f => docs.forEach(f), docChanges: () => ch, metadata: { hasPendingWrites: false, fromCache: false } });
        };
        const l = p => { if (parentOf(p) === path) fire(); };
        listeners.add(l); setTimeout(fire, 0); return () => listeners.delete(l);
      },
      where(f, o, v) { return f === "__id" ? coll(path, [...ids, [o, v]]) : q; }, orderBy() { return q; }, limit() { return q; }, limitToLast() { return q; },
    };
    return q;
  }
  window.__stubDb = { coll, docRef, ts, DEL, STAMP, user };
})();
