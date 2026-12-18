// LocalTube service worker.
// 1. Streams Google Drive videos: <video src="./__drive/<fileId>"> can't send an Authorization header, so this
//    adds the signed-in user's token (kept in IndexedDB by src/lib/drive.ts) and forwards range requests.
// 2. Keeps the app shell available offline: network first for pages, cache first for hashed assets.
const CACHE = 'localtube-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function readToken() {
  return new Promise((resolve) => {
    const req = indexedDB.open('localtube-auth');
    req.onupgradeneeded = () => req.result.createObjectStore('kv'); // same layout idb-keyval creates
    req.onerror = () => resolve(null);
    req.onsuccess = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('kv')) return db.close(), resolve(null);
      const get = db.transaction('kv').objectStore('kv').get('drive-token');
      get.onsuccess = () => (db.close(), resolve(get.result || null));
      get.onerror = () => (db.close(), resolve(null));
    };
  });
}

async function streamFromDrive(request, fileId) {
  const token = await readToken();
  if (!token || token.expires_at < Date.now()) return new Response('Google Drive sign-in expired', { status: 401 });
  const headers = { Authorization: `Bearer ${token.access_token}` };
  const range = request.headers.get('Range');
  if (range) headers.Range = range;
  return fetch(`${token.api}/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`, { headers });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  const drive = url.pathname.match(/\/__drive\/([^/]+)$/);
  if (drive) {
    e.respondWith(streamFromDrive(req, decodeURIComponent(drive[1])));
    return;
  }

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match(new URL('./', self.registration.scope)))),
    );
    return;
  }

  // Built files have content hashes in their names, so a cached copy never goes stale.
  if (url.pathname.includes('/assets/')) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })),
    );
  }
  // Anything else (dev server modules, icons) goes to the network as usual.
});
