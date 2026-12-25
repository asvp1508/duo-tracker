// Duo Tracker service worker: alerts (js/push/sw-push.js), plus a small cache so the app opens faster and works offline.
// - The page and its code (js/, css/): sw-app.js. Kept as one set per version, so opening the app asks the server one question instead of 500.
// - Pictures, icons and the Firebase scripts: served from the cache straight away and refreshed in the background.
// - Nothing from Firestore, Google sign-in or any other site is cached.
importScripts("sw-app.js");
const C = "duo-v1", KEEP = [C, "duo-vision", "duo-cutout"]; // downloaded tools: duo-vision is the camera tracking files (js/vision/vision-files.js), duo-cutout the Closet's cut-out tool
importScripts("js/push/sw-push.js"); // alerts when the app is closed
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
