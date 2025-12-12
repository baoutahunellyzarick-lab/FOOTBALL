const CACHE_NAME = 'caloucha-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  // Force le service worker à devenir actif immédiatement
  self.skipWaiting();
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        // On utilise map + catch pour éviter que l'échec d'un seul fichier ne plante toute l'installation
        return Promise.all(
          urlsToCache.map(url => {
            return cache.add(url).catch(err => console.warn('Failed to cache:', url));
          })
        );
      })
  );
});

self.addEventListener('activate', (event) => {
  // Prend le contrôle des clients immédiatement sans rechargement
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});