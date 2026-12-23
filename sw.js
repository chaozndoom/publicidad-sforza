/* Trabajador de servicio: guarda la app completa para abrir sin internet. */
const VERSION = '120f66fe4c6c';
const CACHE = 'app-' + VERSION;
const LISTA = ["assets/anton-latin-400-normal-Byf51wtH.woff2","assets/archivo-black-latin-400-normal-BTVu2TQR.woff2","assets/barlow-condensed-latin-400-normal-Dc2u_eUW.woff2","assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","assets/bebas-neue-latin-400-normal-9mHNbWWO.woff2","assets/great-vibes-latin-400-normal-q5-78SH_.woff2","assets/heic-to-_Lb7lx0w.js","assets/index-CVV4pb3i.js","assets/index-Di6_n-RP.css","assets/inter-latin-400-normal-C38fXH4l.woff2","assets/inter-latin-700-normal-Yt3aPRUw.woff2","assets/mediabunny-aac-encoder-hPNQWklO.js","assets/montserrat-latin-400-normal-BLhwKU8k.woff2","assets/montserrat-latin-700-normal-BdjcYUrC.woff2","assets/ort-wasm-simd-threaded-BQJNh0bu.mjs","assets/oswald-latin-400-normal-BAFo8sP8.woff2","assets/oswald-latin-700-normal-vy6hmKSr.woff2","assets/pacifico-latin-400-normal-7HIToT7q.woff2","assets/playfair-display-latin-400-normal-CFtfchNt.woff2","assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","assets/poppins-latin-400-normal-cpxAROuN.woff2","assets/poppins-latin-700-normal-Qrb0O0WB.woff2","assets/raleway-latin-400-normal-C5eIEfLm.woff2","assets/raleway-latin-700-normal-BVpQLp0x.woff2","assets/voz.worker-DeBSVlN_.js","icono-180.png","icono-192.png","icono-512.png","icono-mascara.png","index.html","licencias.txt","manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const urls = LISTA.map((a) => new Request(a, { cache: 'reload' }));
    // Por tandas: si una falla, la instalación se reintenta completa en la siguiente visita.
    for (let i = 0; i < urls.length; i += 12) await c.addAll(urls.slice(i, i + 12));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('app-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => { if (e.data === 'actualizar') self.skipWaiting(); });

/** Encabezados que permiten usar varios núcleos en los subtítulos automáticos, aun en hosting sin configuración. */
function aislar(r) {
  if (!r || r.type === 'opaque' || r.type === 'opaqueredirect' || r.status === 206) return r;
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const clave = e.request.mode === 'navigate' ? new URL('index.html', self.registration.scope).href : e.request;
    const guardado = await c.match(clave, { ignoreSearch: true, ignoreVary: true });
    if (guardado) return aislar(guardado);
    return aislar(await fetch(e.request));
  })());
});
