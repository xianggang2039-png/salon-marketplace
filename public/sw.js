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
  const rawLink = (event.notification.data && event.notification.data.link) || "/dispatch";
  // keep the signed-in session (/​~sid) and language (/zh, /ar) of the open tab when following the link
  const localize = (clientUrl, link) => {
    try {
      const base = new URL(clientUrl);
      const m = base.pathname.match(/^\/(~[A-Za-z0-9_-]{16,})/);
      const sid = m ? `/${m[1]}` : "";
      const rest = m ? base.pathname.slice(m[0].length) : base.pathname;
      const lm = rest.match(/^\/(zh|ar)(?=\/|$)/);
      const locale = lm ? `/${lm[1]}` : "";
      const clean = String(link).replace(/^\/~[A-Za-z0-9_-]{16,}/, "").replace(/^\/(zh|ar)(?=\/|$)/, "") || "/";
      return `${base.origin}${sid}${locale}${clean.startsWith("/") ? clean : `/${clean}`}`;
    } catch {
      return link;
    }
  };
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ("focus" in c && c.url && c.url.indexOf(self.location.origin) === 0) {
          const target = localize(c.url, rawLink);
          if ("navigate" in c) return c.navigate(target).then(() => c.focus()).catch(() => c.focus());
          return c.focus();
        }
      }
      return self.clients.openWindow(rawLink);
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
