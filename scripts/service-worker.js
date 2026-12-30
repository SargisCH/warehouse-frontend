// The production build prefixes this file with the public asset allowlist.
const cacheName = "pahak-static-" + buildId;
const assets = new Set(
  publicAssets.map((path) => new URL(path, self.location).href),
);

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(entrypoints);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("pahak-static-") && key !== cacheName)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

async function staticAsset(request) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (
    response.ok &&
    !response.redirected &&
    !response.headers.get("content-type")?.includes("text/html")
  ) {
    await cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (
    request.method !== "GET" ||
    new URL(request.url).origin !== self.location.origin
  )
    return;
  if (assets.has(request.url)) {
    event.respondWith(staticAsset(request));
  } else if (request.mode === "navigate") {
    // Never store HTML, authenticated responses, or business data.
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            '<!doctype html><html lang="hy"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pahak</title><main style="font:18px system-ui;margin:15vh auto;padding:24px;max-width:420px;color:#173062"><h1>Pahak</h1><p>Ինտերնետ կապ չկա։ Վերականգնեք կապը և կրկին փորձեք։</p><p lang="en">You are offline. Reconnect to continue.</p><a href="">Կրկին փորձել / Retry</a></main></html>',
            {
              status: 503,
              headers: {
                "Content-Type": "text/html; charset=utf-8",
                "Cache-Control": "no-store",
              },
            },
          ),
      ),
    );
  }
});
