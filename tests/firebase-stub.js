/* Fake Firebase for the tests: window.firebase (auth + Firestore) on top of the in-memory store from
   firebase-stub-store.js, which the harness serves just before this file. */
(() => {
  const { coll, docRef, ts, DEL, STAMP, user } = window.__stubDb;
  const fs = {
    collection: coll, doc: docRef,
    enablePersistence: () => Promise.resolve(),
    runTransaction: async f => { const ops = [], r = await f({ get: d => d.get(), set: (d, v, o) => ops.push(() => d.set(v, o)) }); ops.forEach(g => g()); return r; },
    batch: () => { const ops = []; return { set: (r, d, o) => ops.push(() => r.set(d, o)), update: (r, d) => ops.push(() => r.update(d)), delete: r => ops.push(() => r.delete()), commit: async () => { for (const f of ops) await f(); } }; },
  };
  const fsFn = () => fs;
  fsFn.FieldValue = { serverTimestamp: () => STAMP, delete: () => DEL, arrayUnion: (...a) => ({ __union: a }), arrayRemove: (...a) => ({ __remove: a }) };
  fsFn.FieldPath = { documentId: () => "__id" };
  fsFn.Blob = { fromUint8Array: a => window.__stubKeep.bytes(Array.from(a)) };
  fsFn.Timestamp = { now: () => ts(Date.now()), fromMillis: ts };
  const auth = { currentUser: user, onAuthStateChanged: cb => { setTimeout(() => cb(user), 10); return () => {}; }, signOut: async () => {}, signInWithPopup: async () => ({ user }), signInWithRedirect: async () => {} };
  if (user) user.reauthenticateWithPopup = async () => ({ user, credential: { accessToken: "test" } });
  const authFn = () => auth;
  authFn.GoogleAuthProvider = function () { this.addScope = () => {}; this.setCustomParameters = () => {}; };
  window.firebase = { initializeApp() {}, auth: authFn, firestore: fsFn, apps: [] };
})();
