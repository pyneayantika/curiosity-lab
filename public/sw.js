/*
 * Curiosity Lab service worker (hand-written, no library).
 * - Keeps the app shell and today's Spark page so they open without internet.
 * - Never caches API calls, form posts or other pages with child data.
 * - Clears saved pages when a parent signs out (home or sign-in page loads).
 */
const VERSION = "v1";
const STATIC_CACHE = `cl-static-${VERSION}`;
const PAGES_CACHE = `cl-pages-${VERSION}`;
const PRECACHE = ["/offline.html", "/icons/icon-192.png", "/icons/icon-512.png"];
const SAVED_PAGES = ["/today"];
const SIGNED_OUT_PAGES = ["/", "/sign-in"];
// When offline, these addresses show a saved page instead (the installed app starts at /launch).
const OFFLINE_FALLBACK = { "/launch": "/today", "/today": "/today" };

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![STATIC_CACHE, PAGES_CACHE].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Built files never change once published: serve from cache first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            const copy = response.clone();
            if (response.ok) caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            return response;
          }),
      ),
    );
    return;
  }

  // Page visits: always try the network first, so content is fresh and sign-in is checked.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (SIGNED_OUT_PAGES.includes(url.pathname)) {
            caches.delete(PAGES_CACHE);
          } else if (response.ok && !response.redirected && SAVED_PAGES.includes(url.pathname)) {
            const copy = response.clone();
            caches.open(PAGES_CACHE).then((cache) => cache.put(url.pathname, copy));
          }
          return response;
        })
        .catch(async () => {
          const fallback = OFFLINE_FALLBACK[url.pathname];
          const saved = fallback ? await caches.match(fallback, { cacheName: PAGES_CACHE }) : null;
          return saved || (await caches.match("/offline.html"));
        }),
    );
  }
});
