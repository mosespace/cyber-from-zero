/* Cyber From Zero service worker: makes the course work offline.
 *
 *  - Built files (/_next/static, icons, fonts) never change under the same name, so they are cache-first.
 *  - Pages are network-first: you always get the newest lesson when online, and the last copy you saw
 *    when offline. If a page was never visited, you see /offline.
 *  - "Download for offline" on the progress page sends us every course URL to save in one go.
 *  - Narration audio is not cached: the files are big and need range requests. They play online only.
 *  - Nothing about the learner is stored here. Progress stays in localStorage.
 */

const VERSION = "v1";
const PAGES = `cfz-pages-${VERSION}`;
const STATIC = `cfz-static-${VERSION}`;
const CORE = ["/", "/path", "/offline", "/manifest.webmanifest", "/android-chrome-192x192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((c) => Promise.allSettled(CORE.map((u) => c.add(u))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("cfz-") && k !== PAGES && k !== STATIC)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

const isStatic = (url) =>
  url.pathname.startsWith("/_next/static/") ||
  /\.(?:png|svg|ico|woff2?|webmanifest)$/.test(url.pathname);

async function cacheFirst(request) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

async function networkFirst(request) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    const hit = await cache.match(request, { ignoreVary: true });
    if (hit) return hit;
    if (request.mode === "navigate") {
      const offline = await cache.match("/offline");
      if (offline) return offline;
    }
    return new Response("You are offline.", {
      status: 503,
      headers: { "Content-Type": "text/plain" },
    });
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith("/audio/") ||
    url.pathname.startsWith("/api/") ||
    url.pathname === "/sw.js"
  )
    return; // let the browser handle these
  if (request.headers.has("range")) return;
  event.respondWith(isStatic(url) ? cacheFirst(request) : networkFirst(request));
});

/** Saves the scripts, styles and fonts a page points to, so the page still works offline. */
async function saveAssets(html) {
  const cache = await caches.open(STATIC);
  const found = new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) || []);
  await Promise.allSettled(
    [...found].map(async (a) => {
      if (await cache.match(a)) return;
      const res = await fetch(a);
      if (res.ok) await cache.put(a, res);
    }),
  );
}

/** The page asks us to save a list of its own URLs. We report progress back as we go. */
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type !== "CACHE_URLS" || !Array.isArray(data.urls)) return;
  const source = event.source;
  const urls = data.urls
    .filter((u) => typeof u === "string" && u.startsWith("/") && !u.startsWith("//"))
    .slice(0, 500);
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGES);
      let done = 0;
      let failed = 0;
      for (const u of urls) {
        try {
          const res = await fetch(u);
          if (res.ok) {
            const html = await res.clone().text();
            await cache.put(u, res);
            await saveAssets(html);
          } else failed++;
        } catch {
          failed++;
        }
        done++;
        source?.postMessage({ type: "CACHE_PROGRESS", done, total: urls.length, failed });
      }
    })(),
  );
});
