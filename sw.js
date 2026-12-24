const CACHE_NAME = 'gemstone-cascade-offline-v2';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './dist/bundle.js',
  './assets/fonts/LilitaOne-Regular.ttf',
  './assets/fonts/VarelaRound-Regular.ttf',
  './assets/backgrounds/confection_bg.png',
  './assets/sprites/candy_ruby.png',
  './assets/sprites/candy_amber.png',
  './assets/sprites/candy_emerald.png',
  './assets/sprites/candy_sapphire.png',
  './assets/sprites/candy_amethyst.png',
  './assets/sprites/candy_citrine.png',
  './assets/sprites/candy_prism.png',
  './assets/sprites/ingredient_cherry.png',
  './assets/sprites/blocker_syrup.png',
  './assets/audio/bgm_cascade.mp3',
  './assets/audio/sfx_swap.wav',
  './assets/audio/sfx_invalid.wav',
  './assets/audio/sfx_pop.wav',
  './assets/audio/sfx_special.wav',
  './assets/audio/sfx_stripe.wav',
  './assets/audio/sfx_bomb.wav',
  './assets/audio/sfx_prism.wav',
  './assets/audio/sfx_sugar_rush.wav',
  './assets/audio/sfx_stage_clear.wav',
  './assets/audio/sfx_stage_fail.wav',
  './assets/audio/sfx_ui_click.wav',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_ASSETS.map(async (url) => {
          try {
            const response = await fetch(url, { cache: 'reload' });
            if (response && response.ok) {
              await cache.put(url, response);
            }
          } catch {
            // Skip any unavailable optional resource so installation still succeeds
          }
        })
      );
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => {
          if (request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        });
    })
  );
});
