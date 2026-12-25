// How the app's own files are kept on this device (loaded by sw.js).
// Every deploy stamps all files with its own time (the Last-Modified header, on GitHub Pages and on Firebase Hosting), so the page's
// stamp says which version is live. Opening the app asks for the page only: same stamp as last time, and every js/ and css/ file comes
// from the saved set; a new stamp, and they are all fetched fresh into a new set. So an update still shows up on the very next open.
const APP = "duo-app-", MARK = "https://duo.local/live-version", SLOW = 3000;
let liveSet = "";
const stamp = res => Date.parse(res.headers.get("last-modified") || "") || 0;
const fresh = u => fetch(u, { cache: "no-cache" });

/* the saved set in use; written down as well, because the browser stops this worker between visits */
async function appSet() {
  if (!liveSet) { const m = await (await caches.open("duo-v1")).match(MARK); liveSet = m ? await m.text() : ""; }
  return liveSet;
}
async function useSet(name) {
  liveSet = name;
  await (await caches.open("duo-v1")).put(MARK, new Response(name));
}
/* once a version has opened twice, the older sets (and copies from before sets existed) aren't needed as a fallback any more */
async function dropOld(name) {
  for (const k of await caches.keys()) if (k.startsWith(APP) && k !== name) await caches.delete(k);
  const c = await caches.open("duo-v1");
  for (const q of await c.keys()) if (/\/(js|css)\/.+\.(js|css)$/.test(new URL(q.url).pathname)) await c.delete(q);
}
/* any saved copy, newest set first: only for when the network fails */
async function anyCopy(u) {
  const sets = (await caches.keys()).filter(k => k.startsWith(APP)).sort().reverse();
  for (const k of [...sets, "duo-v1"]) { const m = await (await caches.open(k)).match(u); if (m) return m; }
}

async function appPage(e) {
  const old = await appSet(), saved = old && await (await caches.open(old)).match("./");
  const net = fresh(e.request.url).then(res => (res.redirected ? fetch(e.request) : res)).catch(() => null);
  /* bad wifi: after 3 seconds, open the version already here */
  const res = await (saved ? Promise.race([net, new Promise(r => setTimeout(r, SLOW))]) : net);
  if (!res || res.status >= 500) return saved || await anyCopy("./") || res || Response.error();
  const t = stamp(res);
  if (res.ok && t) {
    const name = APP + t;
    if (name === old) e.waitUntil(dropOld(name)); else await useSet(name);
    const copy = res.clone();
    e.waitUntil(caches.open(name).then(c => c.put("./", copy)));
  }
  return res;
}

async function appCode(e) {
  const u = e.request.url, name = await appSet(), set = name && await caches.open(name);
  const hit = set && await set.match(u);
  if (hit) return hit;
  const res = await fresh(u).catch(() => null);
  if (!res || res.status >= 500) return await anyCopy(u) || res || Response.error();
  /* a file from another deploy (a server still catching up) is used now but never saved into this set */
  if (set && res.ok && Math.abs(stamp(res) - +name.slice(APP.length)) < 20e3) { const copy = res.clone(); e.waitUntil(set.put(u, copy)); }
  return res;
}
