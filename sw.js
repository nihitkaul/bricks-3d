/**
 * Bricks 3D Offline PWA Service Worker
 * Pre-caches all app code, vendored Three.js + cannon-es libraries, and all 9 Blender GLB models
 * so the game runs 100% offline on desktop and mobile after a single visit.
 */

const CACHE_NAME = "bricks-3d-offline-v5";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./src/game.js",
  "./src/arcade.js",
  "./src/environments.js",
  "./src/physics.js",
  "./src/audio.js",
  "./src/textures.js",
  "./vendor/three.module.min.js",
  "./vendor/cannon-es.js",
  "./vendor/addons/loaders/GLTFLoader.js",
  "./vendor/addons/utils/BufferGeometryUtils.js",
  "./vendor/addons/environments/RoomEnvironment.js",
  "./assets/models/paddle.glb",
  "./assets/models/brick_standard.glb",
  "./assets/models/brick_armored.glb",
  "./assets/models/brick_tnt.glb",
  "./assets/models/tree_nature.glb",
  "./assets/models/planter_mall.glb",
  "./assets/models/satellite_space.glb",
  "./assets/models/mushroom_bumper.glb",
  "./assets/models/boss_core.glb",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isImmutable = url.pathname.includes("/vendor/") || url.pathname.endsWith(".glb");

  if (isImmutable) {
    // Cache-first for vendored libraries and Blender GLB models
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((resp) => {
          if (resp && resp.status === 200 && resp.type === "basic") {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return resp;
        });
      })
    );
    return;
  }

  // Network-first with offline cache fallback for HTML, CSS, and game JS
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === "basic") {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return resp;
      })
      .catch(() => caches.match(event.request).then((c) => c || caches.match("./index.html")))
  );
});
