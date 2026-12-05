const STATIC_CACHE = "lumiere-shell-v1";
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then((cache) => cache.addAll(["/manifest.json", "/icon-192.png", "/icon-512.png"])));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = { title: "Lumière", body: "", link: "/" };
  try { data = Object.assign(data, event.data ? event.data.json() : {}); } catch (e) { data.body = event.data ? event.data.text() : ""; }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icon.svg",
      badge: "/icon.svg",
      vibrate: data.kind === "call" ? [500, 200, 500, 200, 800] : [200, 100, 200, 100, 300],
      requireInteraction: true,
      silent: false,
      tag: data.kind === "call" ? "lumiere-call" : "lumiere-" + Date.now(),
      renotify: true,
      data: { link: data.link || "/dispatch", kind: data.kind || "radio" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ("focus" in c) { c.navigate(link); return c.focus(); } }
      return self.clients.openWindow(link);
    })
  );
});


// Static assets are cached for a faster installed-app shell. Authenticated pages and API responses are never cached.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (["image", "style", "script", "font"].includes(request.destination)) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      const copy = response.clone();
      caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
      return response;
    }).catch(() => cached || Response.error())));
  }
});
