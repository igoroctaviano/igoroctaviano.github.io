/** Serves the encrypted files under v/ as the pages they are, once the password's keys are in the browser's store. */
const ROOT = new URL(self.registration.scope).pathname;
const TYPES = {html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',json:'application/json',md:'text/plain; charset=utf-8',stl:'model/stl',mp3:'audio/mpeg',webp:'image/webp',txt:'text/plain; charset=utf-8'};
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

function store(mode, run){
  return new Promise((ok, no) => {
    const open = indexedDB.open('pulseworks', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('keys');
    open.onerror = () => no(open.error);
    open.onsuccess = () => {
      const db = open.result, tx = db.transaction('keys', mode), r = run(tx.objectStore('keys'));
      tx.oncomplete = () => { db.close(); ok(r.result); };
      tx.onerror = () => { db.close(); no(tx.error); };
    };
  });
}
const text = s => new TextEncoder().encode(s);
async function sealed(keys, name){
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', keys.mac, text('name:' + name)));
  return fetch(ROOT + 'v/' + [...h.slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join(''));
}
async function handle(req, rel){
  const keys = await store('readonly', s => s.get('keys')).catch(() => null);
  if (!keys) return fetch(req);
  const name = rel === '' || rel.endsWith('/') ? rel + 'index.html' : rel;
  const res = await sealed(keys, name);
  if (!res.ok){
    if (!/\.\w+$/.test(name) && (await sealed(keys, name + '/index.html')).ok) return Response.redirect(ROOT + rel + '/', 302);
    if (req.mode === 'navigate' && !(await sealed(keys, 'index.html')).ok){ await store('readwrite', s => s.delete('keys')); return fetch(req); }
    return new Response('Not found', {status: 404});
  }
  const buf = await res.arrayBuffer();
  try {
    const body = await crypto.subtle.decrypt({name:'AES-GCM', iv: buf.slice(0, 12), additionalData: text(name)}, keys.enc, buf.slice(12));
    return new Response(body, {headers: {'Content-Type': TYPES[name.split('.').pop()] || 'application/octet-stream'}});
  } catch {
    return new Response('This file could not be unlocked.', {status: 500});
  }
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(ROOT)) return;
  const rel = decodeURIComponent(u.pathname.slice(ROOT.length));
  if (rel === 'sw.js' || rel.startsWith('v/')) return;
  e.respondWith(handle(e.request, rel));
});
