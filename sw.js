const CACHE = "eurasia-loop-v6";
const SHELL = [
  "./eurasia-loop-guide-mobile.html",
  "./mobile/app.css",
  "./mobile/app.js",
  "./mobile/fonts/plus-jakarta-latin.woff2",
  "./mobile/icon.svg",
  "./mobile/icon-180.png",
  "./mobile/icon-192.png",
  "./mobile/icon-512.png",
  "./mobile/icon-maskable-512.png",
  "./manifest.webmanifest"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  if (req.mode === "navigate") {
    event.respondWith(
      caches.match(req).then(hit => {
        const fresh = fetch(req)
          .then(res => {
            const copy = res.clone();
            caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
            return res;
          })
          .catch(() => hit || caches.match("./eurasia-loop-guide-mobile.html"));
        return hit || fresh;
      })
    );
    return;
  }

  if (new URL(req.url).origin === location.origin) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
