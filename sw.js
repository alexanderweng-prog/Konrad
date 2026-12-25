// Offline-Betrieb: erst Netz (damit Änderungen sofort da sind), sonst gespeicherte Fassung.
const SPEICHER = 'anpfiff-1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const seite = await fetch('./', { cache: 'no-cache' }), html = await seite.clone().text(), lager = await caches.open(SPEICHER);
    await lager.put('./', seite);
    const dateien = [...html.matchAll(/(?:src|href)="([^":]+)"/g)].map(t => t[1]).concat('bilder/wappen.png', 'bilder/maskottchen.png');
    await Promise.all(dateien.map(d => lager.add(d).catch(() => { })));
  })());
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/ton/')) return; // Ergebnisse live, Musik lädt der Browser in Stücken
  e.respondWith((async () => {
    const lager = await caches.open(SPEICHER);
    try {
      const antwort = await fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(6000) });
      if (antwort.ok && !antwort.redirected) lager.put(e.request, antwort.clone());
      return antwort;
    } catch (fehler) {
      const alt = await lager.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await lager.match('./'));
      if (alt) return alt;
      throw fehler;
    }
  })());
});
