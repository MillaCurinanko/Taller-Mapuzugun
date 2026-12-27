/* Súper Pichi Palin · copia para jugar sin conexión. Lo arma herramientas/publica.py: no editar a mano.
   Cada archivo va con su huella, así nunca se mezclan dos versiones. */
const VERSION = 'palin-71a26ef6e1';
const BASE = {
 "figuras.js": "/e3vD/59PhlzZBKhuxhrMZXRYrJVjPj1c3udUJ0OvYk=",
 "index.html": "QPwzEGsFGGcHyHpEC3Hj/Sv6Mp0VhcRv7bL96l5Zo0I=",
 "juego.css": "ke6wt0uCKgCthhO36xmseJOd4zWn7Hlt5EOwlvJuCHM=",
 "juego.js": "r6T5/iYhBoeepCFnzWmRJqyffldKMDCTh0X6qJEPXcI=",
 "manifest.json": "JlKJft6iVzlSV0bTOrsn4McgxHvaWTyNGwvTJTnpryA=",
 "preguntas.js": "oCgx1Sv/6IFZutRMgCa+unuwabbBDaJf+SZZ9zYOvSQ=",
 "reglas.js": "mWj5046cUgCyo7/Z03PE+38ZWhrYIaaEVqvROrfh7zE=",
 "sitio.js": "Xu6LWfs+1ccIjFZdPLtmxaeCsZgDr6i6PpxkrdFwYAg=",
 "sonido.js": "h9IC7S87is5EFOy5LK406cwwqMTlfsOWh/bc8Xs1waM=",
 "voces-base.mp3": "DnxUWy5swLwKqNhDI8ma00IwG0t7gIr/8qELapt9jIY=",
 "voces.js": "wLWnRKxsff9JBtGpaCQp9WxoEQOeFkgmdq91uLBzwjE=",
 "fuentes/baloo2.woff2": "vpJNkdzi/GKISBZ+sfYOFfndIgj01PoPafNu0upGHX8=",
 "fuentes/lilita.woff2": "JQ/75na8jPWqdfd/f9KIVP1YxJWaG+bwZQK2ToqswCA=",
 "img/afiche-bingo.webp": "bkvzBk6gqyPmUxfkGvM7CJRcBC6G05k7y6i0O4/n9r8=",
 "img/afiche-marca.webp": "quCgXvf2hKrkju/5+wFYnQUtJNQNG655lZTlTSHsqm4=",
 "img/afiche-tokata.webp": "tZV8GjTj6nWpQlym5yWF6eeyMxajMAgV7OBQu6aViO0=",
 "img/araucarias.webp": "g0OI59ugtkzJsGgPZ+ErCgwKkLeDUDyuTuOUTDx0Nn0=",
 "img/cancha.webp": "oJC2fvWZWRFHEjne25capcd+vGAH3a+QaazkMyen99g=",
 "img/cartel-amulepe.webp": "OXTzcwD9gZPmLLjmyrz5Utc2opD6dlJ7NBRaIR4WPno=",
 "img/cartel-ocho.webp": "1fFd26MzVEGnTPhEBLKdhZpy1bxLsKRT7qvX7LVXtKY=",
 "img/cartel-pichi.webp": "5SwyBsd6IIrW91YYr/gyXSZvpRU+BtxGmd61ldjuxh0=",
 "img/comidas.webp": "mo+G6C3GIQAJ5yMWS+RdaMgz1w3rdWnR4zl9oVMzBL0=",
 "img/icono-180.png": "qquaRwJMrXgQjLRs4wGtFcD/kFzZSJJpv33zELykfKU=",
 "img/icono-192.png": "dIawMF9Oenx34cfqcLF64ajWOaDzl7vCK8B0XXfvZmE=",
 "img/icono-512.png": "PWPQInbT9LuU7B4VKVyssi+jea8BEJOfJM5YfDfrftw=",
 "img/icono-lleno-512.png": "wuO70EJ9JKWHnxkgZaBkv35AT1A+wnx5zHiqO1edB9I=",
 "img/iconos.webp": "AGBo50oB1GOhJo3X5Vbgsa2ZiW41zX9GEGeRGJX3I1w=",
 "img/lomas.webp": "r45LBra8hNn08Y69rROZCEzt++k4LQ8Jh1J/7yuU9lw=",
 "img/luces-ciudad.webp": "LWry2lXwgGHnyVrDiQRcyT4jO7V4HSYx+Ede1AoWI0c=",
 "img/lugar-bosque.webp": "/FDiz3mQuoAu7P5IXJ1ynBF5wwPxjVoJI9i2kb+jb3M=",
 "img/lugar-ciudad.webp": "QYglZ1XH8LxMbrUxSH9Svm/3DioNEaFt+5sxWwbxT+c=",
 "img/lugar-lago.webp": "mUp4QzXoSXvt1+z4zocBI1/MwwHnNTitO/e6VIC4irk=",
 "img/lugar-rio.webp": "E2MemRwhpv25SMnzi/x7WbqX4Ww6sr60Jx61hzZYTrA=",
 "img/luna.webp": "1tRQYSaxZKAcCG6rRIzQnYNiY8oN9+/9DfDFn9YsJis=",
 "img/mama.webp": "iF8rkqEtn0eKU/D0sWk34GEhikq2wMqL5FB2PgtpGGA=",
 "img/mizawun.webp": "+99L7acjOZKgajAR0XruZG2MBCuLHVracwpXX2Mns/Y=",
 "img/nico-ala.webp": "yVdZPwAnJYAtg/Od4Xqx0RiU0hbB9cnXVPzQIGBntZg=",
 "img/nico-pico1.webp": "kwO+gr97uXjP4RkADV1b7J+/LWwXnkNH8Pqq3kw7WFg=",
 "img/nico-pico2.webp": "Ng7d6bDE3nqp2H8ATBjqBzmLCjwInFFVlhS5oSFoX4M=",
 "img/nico-sinojos.webp": "x0ghqbPY6QQQ6hiDtbCbHo9gaTCJ6/CiYtElMPazmSc=",
 "img/nico.webp": "qepXciUX2slG0akoLxcYozofrOjoIz732T+iHk/3Slo=",
 "img/nubes.webp": "gxSL3GXHdlcyh95IHJmXjnaDuA5LpOFPP1+YdAv5xtQ=",
 "img/pichi-ala.webp": "nfy8x7TTZ/0bEXXaLFz0W58WN79kWZYm6kykWwjQaIk=",
 "img/pichi-pico1.webp": "yGUvBo/ChUiVoW2dwhINj6UaEVN8pjr4veOjKZQnxtk=",
 "img/pichi-pico2.webp": "N/hYSeCaqOBFLgAqoS5kKTEgGYVhFHGqlX/uOGDI3wA=",
 "img/pichi-sinjockey.webp": "RvabbS99aN9WJOLS1fO+ndZrKqLEvLSS1b1PM93cNe8=",
 "img/pichi-sinojos.webp": "qtm5oYyaNFwmcNo0j4ZPtUET9RApV6rZUn2/TPXcDbo=",
 "img/pichi-zomo.webp": "/D3GVdVTClPudWidCSu62bbvBsI8Xdw4KCbTiZs/W/E=",
 "img/pichi.webp": "g7BiNJQCDZWr2asXLbigTLjEMk2hphCfOju6fVjAbJ0=",
 "img/puesto.webp": "Eun5zw9npbC/hDhctX17YYWm2z24nI+oePCVzfaCbTA=",
 "img/sol.webp": "UgeSj6TUWsL1XbxYBgu5Y+GHSlA7d2dUsO+ZgtuRP+U=",
 "img/volcan.webp": "J86WLWk77bzyhfwam8rYVT66z66FafAABmLJpcRryuI="
};
const VOCES = {
 "voces-chalin.mp3": "JlR9sV+27uz9RBYXsLmMMRBITfj5rNj+vnb9irQIVcE=",
 "voces-frases.mp3": "LNOVcTjrMJgRYeh2ZFXaWGnowpdFNLeZDnYeE8pMg7c=",
 "voces-iney.mp3": "UfN9Nkh9QuzNSlPsPhotLv26K4UsJO0kX1BE86mBM7o=",
 "voces-palabras.mp3": "s5EOZh1X48ROTCo+GmF+yF3B3neJwxDrpu9EZFq608w=",
 "voces-verbos.mp3": "a+/kcvzLwRHq+7feAAmo72JGp6opMGFrR40n7Tu8E4E="
};
const HUELLA = Object.assign({}, BASE, VOCES);
const raiz = new URL('./', self.location.href).href;

/* primero con lo que el navegador ya bajó; si no calza la huella, de nuevo desde la red */
async function baja(u) {
  const o = { integrity: 'sha256-' + HUELLA[u] };
  try { return await fetch(new Request(u, o)); } catch (e) { return fetch(new Request(u, { ...o, cache: 'reload' })); }
}
async function guarda(caja, u) {
  if (await caja.match(u)) return;
  const r = await baja(u);
  if (!r.ok) throw new Error(u);
  await caja.put(u, r);
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const caja = await caches.open(VERSION);
  await Promise.all(Object.keys(BASE).map(u => guarda(caja, u)));
  await Promise.all(Object.keys(VOCES).map(u => guarda(caja, u).catch(() => {}))); /* las que falten se guardan al usarlas */
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('palin-') && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => { if (e.data === 'cambia') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (!url.href.startsWith(raiz)) return;
  let u = url.href.slice(raiz.length).split(/[?#]/)[0];
  if (e.request.mode === 'navigate' && !u) u = 'index.html';
  if (!(u in HUELLA)) return;
  e.respondWith((async () => {
    const caja = await caches.open(VERSION), copia = await caja.match(u);
    if (copia) return copia;
    try { const r = await baja(u); if (r.ok) { await caja.put(u, r.clone()); } return r; }
    catch (err) { return new Response('', { status: 503 }); }
  })());
});
