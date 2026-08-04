/* ============================================================
   FORJA · sw.js
   Service worker: guarda la app completa en caché para que
   funcione sin internet una vez abierta la primera vez.
   Solo se registra si la página se sirve por http/https.
   ============================================================ */
var CACHE = 'forja-v1';
var FILES = [
  'index.html',
  'manifest.json',
  'assets/icon.svg',
  'css/styles.css',
  'js/core/utils.js',
  'js/core/storage.js',
  'js/core/audio.js',
  'js/core/charts.js',
  'js/core/profile.js',
  'js/core/gamification.js',
  'js/data/bodymap.js',
  'js/data/exercise-art.js',
  'js/data/exercises.js',
  'js/data/ex-upper.js',
  'js/data/ex-core.js',
  'js/data/ex-lower.js',
  'js/data/ex-cardio.js',
  'js/data/routines.js',
  'js/data/nutrition.js',
  'js/data/ranks.js',
  'js/data/achievements.js',
  'js/data/missions.js',
  'js/ui/components.js',
  'js/views/onboarding.js',
  'js/views/home.js',
  'js/views/explore.js',
  'js/views/player.js',
  'js/views/stats.js',
  'js/views/ranking.js',
  'js/views/achievements.js',
  'js/views/profile.js',
  'js/app.js'
];

self.addEventListener('install', function (ev) {
  ev.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(FILES.map(function (f) {
        return c.add(new Request(f, { cache: 'reload' })).catch(function () { /* ignora fallos sueltos */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (ev) {
  if (ev.request.method !== 'GET') return;
  ev.respondWith(
    caches.match(ev.request).then(function (hit) {
      if (hit) return hit;
      return fetch(ev.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(ev.request, copy); }).catch(function () { });
        return res;
      }).catch(function () {
        return caches.match('index.html');
      });
    })
  );
});
