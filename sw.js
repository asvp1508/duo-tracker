// Duo Tracker service worker: pop-up alerts on phones, plus a small cache so the app opens faster and works offline.
// - The page and its code (js/, css/): sw-app.js. Kept as one set per version, so opening the app asks the server one question instead of 500.
// - Pictures, icons and the Firebase scripts: served from the cache straight away and refreshed in the background.
// - Nothing from Firestore, Google sign-in or any other site is cached.
importScripts("sw-app.js");
const C = "duo-v1", KEEP = [C, "duo-vision", "duo-cutout"]; // downloaded tools: duo-vision is the camera tracking files (js/vision/vision-files.js), duo-cutout the Closet's cut-out tool
// Push when the app is closed: Firebase Cloud Messaging shows the notification sent by push-sender.gs.
try {
  importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");
  firebase.initializeApp({ apiKey: "AIzaSyA2xP73ZYDz2XvKPt1OlQSrXYQQw--WgQM", authDomain: "duo-tracker-5dca7.firebaseapp.com", projectId: "duo-tracker-5dca7", storageBucket: "duo-tracker-5dca7.firebasestorage.app", messagingSenderId: "678527478444", appId: "1:678527478444:web:305a9e6c4db2e2de4c8d09" });
  firebase.messaging();
} catch (e) { /* offline or blocked: pop-ups from the open app still work */ }
const STATIC = /\/(img|icons)\/|\/favicon\.ico$|\/manifest\.webmanifest$|^https:\/\/www\.gstatic\.com\/firebasejs\/|^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (!KEEP.includes(k) && !k.startsWith(APP)) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  const r = e.request, u = r.url;
  if (r.method !== "GET") return;
  const same = new URL(u).origin === self.location.origin;
  const path = new URL(u).pathname, code = same && /\/(js|css)\/.+\.(js|css)$/.test(path);
  if (code) return e.respondWith(appCode(e));
  if (same && (r.mode === "navigate" || /\/(index\.html)?(\?.*)?$/.test(path))) return e.respondWith(appPage(e));
  if (STATIC.test(u)) {
    e.respondWith(caches.open(C).then(async c => {
      const hit = await c.match(r);
      const net = fetch(r).then(res => { if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{const c=cs.find(x=>"focus" in x);return c?c.focus():self.clients.openWindow("./")}))});
