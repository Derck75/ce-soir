// Ce soir : l'app s'ouvre toujours depuis le téléphone, avec ou sans réseau. La version suivante se prépare en
// arrière-plan ; c'est la page qui décide quand l'appliquer (sources/app/versions.js). Augmenter V à chaque mise en ligne.
const V = 'ce-soir-v31', IMG = 'ce-soir-img';
const ICI = new URL('./', location), COQUE = ['./manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const r = await fetch('./', { cache: 'reload' });
  // Page d'une autre version (serveur pas encore à jour partout) : on n'installe rien, le téléphone réessaiera
  if (!r.ok || !(await r.clone().text()).includes(`content="${V}"`)) throw new Error('page pas encore à jour');
  const c = await caches.open(V);
  await c.addAll(COQUE.map(u => new Request(u, { cache: 'reload' })));
  await c.put('./', r);
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^ce-soir-v/.test(k) && k !== V) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'appliquer') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), chezMoi = u.origin === ICI.origin && u.pathname.startsWith(ICI.pathname);
  if (r.method !== 'GET' || r.headers.has('x-app-token')) return;
  const nom = u.pathname.slice(ICI.pathname.length);
  if (r.mode === 'navigate') { if (chezMoi && /^(index\.html)?$/.test(nom)) e.respondWith(garde('./', r)); return; }
  if (chezMoi && COQUE.includes('./' + nom)) return e.respondWith(garde('./' + nom, r));
  if (r.destination === 'image' && (chezMoi && nom.startsWith('img/') || /^\/(ph|photo)\//.test(u.pathname))) e.respondWith(image(e, r));
});
const garde = async (cle, r) => (await caches.match(cle, { cacheName: V })) || fetch(r);
// Photos : gardées d'une version à l'autre. L'adresse porte leur empreinte, une photo refaite remplace donc l'ancienne.
async function image(e, r) {
  const c = await caches.open(IMG), x = await c.match(r); if (x) return x;
  const res = await fetch(r);
  // « no-store » : le relais n'a pas encore la photo demandée (juste refaite), on ne garde pas l'ancienne sous sa nouvelle adresse
  if (res.ok && !/no-store/.test(res.headers.get('cache-control') || '')) { const copie = res.clone(); e.waitUntil(c.delete(r, { ignoreSearch: true }).then(() => c.put(r, copie))); }
  return res;
}
// Minuteur : la notification arrive même app fermée (Web Push envoyé par le relais).
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Minuteur terminé', { body: d.body || '', tag: d.tag || 'minuteur', renotify: true, requireInteraction: true, icon: './icon-192.png', badge: './icon-192.png', vibrate: [300, 150, 300, 150, 600] }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if ('focus' in c) return c.focus(); return self.clients.openWindow('./'); }));
});
