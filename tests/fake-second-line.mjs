/* a tiny Realtime Database: one tree, listeners by path */
export const fakeLine = page => page.evaluate(() => {
  const T = window.__rt = { v: {} }; const L = {};
  const at = (p, make) => p.reduce((o, k) => o && (o[k] ??= make ? {} : undefined), T.v), tell = () => setTimeout(() => Object.entries(L).forEach(([k, f]) => f({ val: () => JSON.parse(JSON.stringify(at(k.split("/")) ?? null)) })), 5);
  const ref = p => ({ child: k => ref(p.concat(String(k).split("/"))), set: async x => { at(p.slice(0, -1), true)[p.at(-1)] = x; tell(); }, remove: async () => { const o = at(p.slice(0, -1)); if (o) delete o[p.at(-1)]; tell(); }, on: (e, f) => { L[p.join("/")] = f; tell(); }, off: () => { delete L[p.join("/")]; }, get root() { return ref([]); } });
  
  T.tell = tell; firebase.database = Object.assign(() => ({ ref: () => ref([]) }), { ServerValue: { get TIMESTAMP() { return Date.now(); } } }); return rtStart();
});
