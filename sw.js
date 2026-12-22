const CACHE_NAME = 'biblioteca-v2';
// ... existing code ...
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const isHtml =
    event.request.mode === 'navigate' ||
    (event.request.headers.get('accept') || '').includes('text/html');

  // Para o HTML principal, busca sempre na rede primeiro e só usa o cache offline
  if (isHtml) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Para ícones, manifest e demais assets, usa cache com fallback para rede
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});