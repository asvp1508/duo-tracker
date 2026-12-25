/* Runs inside the service worker (sw.js loads it): shows the alerts push-sender/ sends, and opens the app when you tap one.
   Each push carries only data: {title, body, tag, kind: chat|call|due|test, id, tab}. */
const PUSH_APPLE = /iP(hone|ad|od)|Macintosh.*Version\//.test(self.navigator.userAgent);
const PUSH_ICON = new URL("icons/icon-192.png", self.registration.scope).href;

/* An open Duo tab may already have shown this. Ask it (js/push/push-tell.js answers); a frozen or closed one stays silent. */
const pushAsk = (c, d) => new Promise(ok => {
  const ch = new MessageChannel(), t = setTimeout(() => ok(false), 500);
  ch.port1.onmessage = e => { clearTimeout(t); ok(e.data === true); };
  c.postMessage({ duoPush: d }, [ch.port2]);
});
async function pushShown(d) {
  if (d.kind !== "chat" && d.kind !== "call") return false;
  const cs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  return (await Promise.all(cs.map(c => pushAsk(c, d)))).some(Boolean);
}
const pushPop = d => self.registration.showNotification(d.title || "Duo", {
  body: d.body || "", tag: d.tag || "duo", renotify: true, icon: PUSH_ICON, badge: PUSH_ICON,
  vibrate: d.kind === "call" ? [400, 200, 400, 200, 400] : [80, 40, 80], requireInteraction: d.kind === "call", data: { tab: d.tab || "" },
});
/* Apple takes alerts away from an app that gets a push and shows nothing, so there it is shown first and then cleared. */
async function pushGot(d) {
  if (!PUSH_APPLE) { if (!await pushShown(d)) await pushPop(d); return; }
  await pushPop(d);
  if (await pushShown(d)) (await self.registration.getNotifications({ tag: d.tag })).forEach(n => n.close());
}
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json().data || {}; } catch (x) { /* not one of ours: still show something */ }
  e.waitUntil(pushGot(d));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const tab = (e.notification.data || {}).tab || "";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => "focus" in x);
    if (!c) return self.clients.openWindow(self.registration.scope + (tab ? "#" + tab : ""));
    if (tab) c.postMessage({ duoGo: tab });
    return c.focus();
  }));
});
