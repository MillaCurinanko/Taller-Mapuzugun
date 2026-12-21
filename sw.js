/* Wiñokintun mapuzugun mew · service worker
   Guarda páginas, estilos, programas, fuentes, datos, imágenes y audios para usar el sitio sin conexión.
   Al publicar cambios, sube el número de VERSION para que los celulares reciban lo nuevo. */
const VERSION = 'km-2026-12-c25';
const CACHE = 'kimeltun-' + VERSION;
/* Los audios van en una caja aparte que no se borra con cada VERSION: así el celular solo baja los nuevos.
   Si se reemplaza una grabación que ya estaba (mismo nombre de archivo), cambia también AUDIOS. */
const AUDIOS = 'kimeltun-audios-2026-12-19';
const esAudio = u => /\/audios\/[^/]+\.mp3$/.test(new URL(u, self.location.href).pathname);

const BASE = [
  './', 'index.html', 'estudio.html', 'practica.html', 'iney.html',
  'guia-1.html', 'guia-2.html', 'guia-3.html', 'guia-4.html', 'resultados.html',
  'conjugar.html', 'fichas.html', 'guion.html', 'escucha.html', 'escucha.js', 'basico.html', 'b1-guia-1.html', 'b1-guia-2.html', 'apoyo.js', 'estudio.js', 'conjugar.js', 'fichas.js', 'practica-datos.js', 'practica.js',
  'estilos.css', 'marco.js', 'app.js', 'guia4.js', 'inicio.js', 'iney.js', 'telar.js', 'config.js',
  'manifest.json', 'b1-guia-3.html', 'b1-guia-4.html', 'encuentro.css',
  'cuaderno.html', 'cuaderno.css', 'cuaderno.js', 'guias/basico-1/cuaderno.pdf',
  'tandas.html', 'docs/guion-grabacion-b1.json', 'img/guia/kuche.jpg',
  'img/guia/fucha.jpg', 'img/guia/txewa.jpg', 'img/guia/sayen.jpg',
  'fuentes/alegreya-latin-400-normal.woff2', 'fuentes/alegreya-latin-400-italic.woff2', 'fuentes/alegreya-latin-700-normal.woff2',
  'fuentes/alegreya-sans-latin-400-normal.woff2', 'fuentes/alegreya-sans-latin-700-normal.woff2', 'fuentes/alegreya-sans-latin-800-normal.woff2',
  'datos/vocabulario.json', 'datos/verbos.json', 'datos/sufijos.json', 'datos/expresiones.json', 'datos/reglas.json', 'datos/practica.json', 'datos/meta.json', 'datos/basico1.json',
  'img/fondos/lino.webp', 'img/fondos/franja.webp', 'img/fondos/araucarias.webp', 'img/fondos/estrella.webp', 'img/fondos/portada.webp',
  'img/marca/simbolo.svg', 'img/marca/estrella.svg', 'img/marca/ramas.svg', 'img/marca/texto-una-linea.svg', 'img/marca/texto-dos-lineas.svg', 'img/marca/logo-horizontal-blanco.svg',
  'img/iney/cristian-conversatorio.webp', 'img/iney/cristian-mesa.webp', 'img/iney/cristian-familia.webp', 'img/iney/rio.webp', 'img/iney/feria-libros.webp', 'img/iney/salto-agua.webp', 'img/iney/radio-calle.webp', 'img/iney/afkilpe.webp', 'img/iney/wenufoye-plaza.webp', 'img/iney/pasto-piedras.webp', 'img/iney/petu-weychaleyin.webp', 'img/iney/piwkentukufige.webp',
  'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/apple-touch-icon.png',
  'audios/lista.json', 'audios/frases.json', 'audios/escucha.json',
  'videos/mari-mari-urbano.webp', 'videos/mari-mari-rural.webp'
];

/* Guarda cada archivo por separado: si uno falta, los demás igual quedan guardados */
async function guardaTodo(cache, lista) {
  await Promise.all(lista.map(u => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
}

/* Audios: son cientos, así que se piden de a 12 y solo los que todavía no están en la caja de audios */
async function guardaAudios(lista) {
  const caja = await caches.open(AUDIOS);
  for (let i = 0; i < lista.length; i += 12) {
    await Promise.all(lista.slice(i, i + 12).map(async u => {
      try { if (!(await caja.match(u))) await caja.add(new Request(u, { cache: 'reload' })); } catch (err) { /* sigue con los demás */ }
    }));
  }
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await guardaTodo(cache, BASE);
    /* Audios: audios/lista.json enumera los archivos grabados por Cristian */
    try {
      const r = await fetch('audios/lista.json', { cache: 'reload' });
      if (r.ok) { const lista = await r.json(); if (Array.isArray(lista)) await guardaAudios(lista.map(a => 'audios/' + a)); }
    } catch (err) { /* sin audios todavía */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const claves = await caches.keys();
    await Promise.all(claves.filter(k => k.startsWith('kimeltun-') && k !== CACHE && k !== AUDIOS).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

/* Safari pide los audios por tramos (Range): se responde el tramo desde la copia guardada */
async function tramo(req, resp) {
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m) return resp;
  const datos = await resp.arrayBuffer();
  const ini = +m[1], fin = m[2] ? Math.min(+m[2], datos.byteLength - 1) : datos.byteLength - 1;
  return new Response(datos.slice(ini, fin + 1), {
    status: 206, statusText: 'Partial Content',
    headers: {
      'Content-Type': resp.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${ini}-${fin}/${datos.byteLength}`,
      'Content-Length': String(fin - ini + 1), 'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            // YouTube, registro de resultados: directo a la red
  if (/\/videos\/[^/]+\.mp4$/.test(url.pathname)) return; // videos: pesan varios MB, se ven solo con conexión

  e.respondWith((async () => {
    const cache = await caches.open(esAudio(req.url) ? AUDIOS : CACHE);
    const esPagina = req.mode === 'navigate';
    const guardada = await cache.match(req, { ignoreSearch: true });

    if (req.headers.has('range')) {
      if (guardada) return tramo(req, guardada.clone());
      /* Primera vez: se pide el archivo entero para guardarlo y se devuelve el tramo */
      try {
        const completo = await fetch(url.href);
        if (completo.ok) { cache.put(url.href, completo.clone()); return tramo(req, completo); }
        return completo;
      } catch (err) { return new Response('', { status: 503 }); }
    }

    if (esPagina) {
      /* Páginas: primero la red (para ver lo último), y si no hay conexión, la copia guardada */
      try {
        const fresca = await fetch(req);
        if (fresca.ok) cache.put(req, fresca.clone());
        return fresca;
      } catch (err) {
        return guardada || (await cache.match('index.html')) || new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    }

    /* Lo demás: se entrega la copia guardada al instante y se actualiza por detrás */
    const red = fetch(req).then(r => { if (r.ok && r.status === 200) cache.put(req, r.clone()); return r; }).catch(() => null);
    if (guardada) { e.waitUntil(red); return guardada; }
    return (await red) || new Response('', { status: 503 });
  })());
});
