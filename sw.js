const CACHE_NAME = "beaver-creek-hub-v10";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./data-kjus.js",
  "./app.js",
  "./kjus-live-stock.json",
  "./manifest.json",
  "./icon.svg",
  "./images/qr-iphone.svg",
  "./fonts/dm-sans-400-700-latin.woff2",
  "./fonts/dm-mono-400-latin.woff2",
  "./fonts/dm-mono-500-latin.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
