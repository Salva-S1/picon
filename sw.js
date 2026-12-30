// Guarda Picón en el celular para que abra al toque y no pida todo de nuevo cada vez.
// La página (index.html) siempre se pide primero a internet: así, lo que se publica llega la siguiente vez que abren. Solo si no hay señal o demora mucho sale la guardada.
// Lo demás lleva ?v=N (o no cambia nunca, como letras e íconos): se guarda una vez y ya no se vuelve a pedir. Por eso hay que subir ese número con cada cambio.
const CAJA = 'picon', RAIZ = new URL('./', self.registration.scope).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(RAIZ)) return; // Supabase y lo demás, directo
  if (e.request.mode === 'navigate') { if (u.pathname === new URL(RAIZ).pathname) e.respondWith(pagina(e)); }
  else if (u.searchParams.has('v') || /\/(fuentes|iconos)\//.test(u.pathname)) e.respondWith(guardado(e.request, u));
});
async function pagina(e) {
  const caja = await caches.open(CAJA), red = fetch(RAIZ, { cache: 'no-cache' }).then(async r => { if (r.ok) await caja.put(RAIZ, r.clone()); return r; }); e.waitUntil(red.catch(() => {}));
  const vieja = await caja.match(RAIZ); if (!vieja) return red;
  return Promise.race([red.then(r => r.ok ? r : vieja).catch(() => vieja), new Promise(ok => setTimeout(ok, 2500, vieja))]);
}
async function guardado(q, u) {
  const caja = await caches.open(CAJA), ya = await caja.match(q); if (ya) return ya;
  const r = await fetch(q); if (r.ok && r.status === 200) { await caja.put(q, r.clone()); for (const v of await caja.keys(q, { ignoreSearch: true })) if (new URL(v.url).search !== u.search) await caja.delete(v); } return r; // al llegar una versión nueva se borra la anterior
}
