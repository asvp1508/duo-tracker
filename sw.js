// Duo Tracker: only here so the app can show pop-up alerts on phones. It doesn't cache anything.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{const c=cs.find(x=>"focus" in x);return c?c.focus():self.clients.openWindow("./")}))});
