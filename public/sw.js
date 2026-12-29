/* Offline: the app shell and the 3D assets are kept after the first visit, so a person with weak signal at home
   can still open their plan. Pages: network first, then the saved copy. Built files and 3D: saved copy first. */
const CACHE = 'rebound-v7';
/* A host may answer a missing file with the app's own page. That page is never kept as code, and a file is never kept as the page. */
const isPage = r => /text\/html/.test(r.headers.get('content-type') || '');
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/', '/manifest.webmanifest', '/favicon.svg']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { if (r.ok && u.pathname === '/' && isPage(r)) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('/', copy)); } return r; }).catch(() => caches.match('/')));
    return;
  }
  if (u.pathname.startsWith('/assets/') || u.pathname.startsWith('/3d/') || u.pathname.startsWith('/face/') || u.pathname.startsWith('/bag/') || (u.pathname.startsWith('/night/') && /webp$/.test(u.pathname))) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok && !isPage(r)) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
  }
});
self.addEventListener('message', e => {
  const list = (e.data && Array.isArray(e.data.keep) ? e.data.keep : []).filter(x => { try { const u = new URL(x); return u.origin === location.origin && /^\/(assets|3d)\//.test(u.pathname); } catch { return false; } });
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(list.map(async x => { if (!(await c.match(x))) { const r = await fetch(x); if (r.ok && !isPage(r)) await c.put(x, r); } }).map(p => p.catch(() => {})))));
});
