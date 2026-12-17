const CACHE = "eurasia-loop-v14";
/* 大文件从 CDN 预缓存；和 index.html 里的版本号保持一致 */
const CDN = "https://gcore.jsdelivr.net/gh/fangshuoyin/eurasia-loop-guide@v12/";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  CDN + "mobile/base.css",
  CDN + "mobile/data.js",
  "./mobile/app.css",
  "./mobile/app.js",
  "./mobile/fonts/plus-jakarta-latin.woff2",
  "./mobile/icon.svg",
  "./mobile/icon-180.png",
  "./mobile/icon-192.png",
  CDN + "mobile/icon-512.png",
  CDN + "mobile/icon-maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(SHELL.map(u => cache.add(new Request(u, {cache:"reload"})).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 页面加载完成后把实际命中的资源（可能是 CDN）也存进缓存，离线时同样能开 */
self.addEventListener("message", event => {
  const data = event.data || {};
  if (data.type !== "warm" || !Array.isArray(data.urls)) return;
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      Promise.all(data.urls.map(u => cache.match(u).then(hit => hit ? null : cache.add(u).catch(() => {}))))
    )
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  if (req.mode === "navigate") {
    event.respondWith(
      caches.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
        if (hit) { net.catch(() => {}); return hit; }
        return net.catch(() => caches.match("./index.html").then(f => f || caches.match("./")));
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => {
      if (hit) {
        fetch(req).then(res => {
          if (res && res.ok) caches.open(CACHE).then(c => c.put(req, res.clone())).catch(() => {});
        }).catch(() => {});
        return hit;
      }
      return fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
