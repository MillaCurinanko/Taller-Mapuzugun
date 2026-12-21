/* Wiñokintun mapuzugun mew · marco del sitio
   Un solo lugar para la cabecera, las cuatro pestañas, el pie, los símbolos de witxal,
   el índice de las guías y la instalación como app (PWA).
   Se carga con <script src="marco.js"></script> justo al abrir <body>. */
(function () {
  'use strict';
  /* Símbolos: lukutuwe (3), wagülen, rombo y cruz escalonada de la franja ñimin.
     Todos vienen de los motivos que ya tenía el sitio; no se dibujó ninguno nuevo. */
  const SIMBOLOS = "<svg xmlns='http://www.w3.org/2000/svg' style='display:none' aria-hidden='true'><symbol id='luku1' viewBox='0 0 225 360'><path fill-rule='evenodd' d='M111 273 98 322 125 322ZM4 315 4 340 13 340 16 331 21 331 21 345 17 346 17 359 56 359 56 346 51 345 51 331 55 330 57 332 59 340 68 340 68 315 43 315 41 313 41 269 103 268 110 238 112 237 120 268 182 269 182 313 180 315 155 315 155 340 164 340 167 331 172 331 172 345 167 347 167 359 206 359 206 346 202 345 203 330 207 331 210 340 219 340 219 315 194 315 192 313 192 256 127 257 124 253 112 207 98 255 96 257 31 256 31 313 29 315ZM79 0 79 17 92 18 92 42 83 42 83 27 53 27 53 38 73 39 73 69 66 69 66 48 36 48 36 59 56 60 56 96 48 96 48 67 19 67 19 78 40 79 40 120 9 120 10 95 29 96 29 105 15 106 15 112 34 112 34 87 0 87 0 126 103 126 105 128 78 233 76 235 41 234 41 190 43 188 68 188 68 163 59 163 57 171 55 173 51 172 51 158 56 157 56 144 17 144 17 157 21 158 21 172 16 172 13 163 4 163 4 188 29 188 31 190 31 246 84 246 110 143 112 142 139 246 192 247 192 190 194 188 219 188 219 163 210 163 207 172 203 173 202 158 206 157 206 144 167 144 167 157 172 158 172 172 167 172 164 163 155 163 155 188 180 188 182 190 182 234 147 235 145 233 119 127 223 127 224 87 189 87 189 112 208 112 208 106 194 105 194 96 213 95 214 120 184 121 183 79 204 78 204 67 175 67 175 96 167 96 167 60 187 59 187 48 157 48 157 69 151 70 150 39 170 38 170 27 140 27 141 42 132 43 131 18 144 17 144 0Z'/></symbol><symbol id='luku2' viewBox='0 0 224 360'><path fill-rule='evenodd' d='M90 0 89 50 86 47 78 19 49 19 49 38 68 38 70 40 79 80 75 81 61 56 34 56 34 76 54 76 75 107 75 110 71 114 53 97 25 97 25 118 50 118 51 140 5 141 5 167 83 167 84 169 59 239 34 238 35 227 55 227 55 189 47 189 44 209 34 210 33 176 22 176 22 209 12 210 11 184 0 184 0 227 16 228 16 255 55 256 45 269 16 269 16 300 0 301 0 343 11 343 11 319 13 317 20 317 22 319 22 359 33 359 33 318 42 317 43 346 55 346 55 301 35 301 34 289 89 288 96 270 99 267 124 267 134 288 189 289 188 301 168 301 168 346 180 346 179 319 181 317 189 317 190 359 201 359 201 319 203 317 210 317 212 319 212 343 223 343 223 301 207 300 207 269 178 269 168 256 207 255 207 228 223 227 223 184 212 184 211 210 201 209 201 176 190 176 189 210 180 210 176 189 168 189 168 227 188 227 189 238 164 239 139 168 218 167 218 141 173 141 171 139 173 118 198 118 198 97 170 97 154 113 151 114 148 110 148 107 169 76 189 76 189 56 162 56 148 81 144 80 153 40 155 38 174 38 174 19 145 19 137 47 134 50 133 0Z'/></symbol><symbol id='luku3' viewBox='0 0 225 360'><path fill-rule='evenodd' d='M112 239 89 298 136 298ZM6 309 6 336 21 336 23 330 31 345 30 347 21 347 21 359 53 359 53 347 42 346 48 332 53 331 54 336 75 336 86 309 40 309 39 279 79 278 111 212 113 211 146 278 186 279 185 309 139 309 150 336 171 336 172 331 175 330 177 332 183 346 172 347 172 359 204 359 204 347 194 346 200 332 202 330 204 336 219 336 219 309 202 308 202 266 152 266 112 187 75 264 73 266 23 266 23 308ZM99 84 99 99 126 99 126 84ZM20 20 21 31 35 55 31 56 18 39 1 39 1 140 108 141 108 150 67 233 39 232 39 205 69 204 81 179 80 172 63 172 50 187 48 186 57 167 60 166 60 151 21 151 21 166 24 168 29 185 27 187 24 187 21 184 16 172 0 173 0 204 23 205 23 246 72 246 112 165 153 246 202 246 202 205 224 204 224 172 209 172 204 184 201 187 198 187 196 185 201 168 204 166 204 151 165 151 165 166 168 167 177 186 173 186 162 172 145 172 144 179 156 204 186 205 186 232 158 233 117 150 117 141 224 140 224 39 207 39 194 56 191 56 190 54 204 31 204 20 153 20 139 40 135 40 135 37 152 9 152 0 73 0 73 9 90 37 90 40 86 40 72 20ZM59 77 94 76 95 54 130 54 131 76 166 77 166 106 131 107 130 129 95 129 94 107 59 106Z'/></symbol><symbol id='waglen' viewBox='0 0 549 554'><path fill-rule='evenodd' d='M158 0 158 162 6 164 114 276 0 391 158 392 158 553 273 441 386 553 386 391 388 389 548 389 440 281 548 167 388 167 387 6 277 114ZM177 45 277 140 367 51 369 53 369 185 504 186 414 280 503 370 368 371 367 507 274 414 177 508 176 372 45 371 139 277 50 183 176 182Z'/></symbol><symbol id='rombo' viewBox='53 31 311 336'><path fill-rule='evenodd' d='M186 37 142 37 141 79 98 79 98 139 59 140 59 258 98 259 98 319 141 319 142 361 274 361 275 319 319 319 319 259 358 258 358 140 319 139 319 79 275 79 274 37ZM187 83 230 83 231 120 275 121 276 162 320 163 320 235 276 236 275 277 231 278 230 315 187 315 185 278 141 277 141 236 97 235 97 163 141 162 141 121 185 120ZM187 145 187 181 143 182 142 208 185 208 187 210 187 245 230 245 230 209 274 208 274 182 231 182 230 145Z'/></symbol><symbol id='cruz' viewBox='91 77 235 244'><path fill-rule='evenodd' d='M187 83 230 83 231 120 275 121 276 162 320 163 320 235 276 236 275 277 231 278 230 315 187 315 185 278 141 277 141 236 97 235 97 163 141 162 141 121 185 120ZM187 145 187 181 143 182 142 208 185 208 187 210 187 245 230 245 230 209 274 208 274 182 231 182 230 145Z'/></symbol></svg>";

  const PESTANAS = [
    ['index.html', 'Inicio', 'waglen', '0 0 549 554'],
    ['estudio.html', 'Estudio', 'cruz', '0 0 235 244'],
    ['practica.html', 'Práctica', 'rombo', '0 0 311 336'],
    ['iney.html', 'Iney am ta iñche', 'luku1', '0 0 225 360', 'Quién soy']
  ];
  const aqui = location.pathname.split('/').pop() || 'index.html';
  const activa = /^(index\.html)?$/.test(aqui) ? 'index.html'
    : /^(practica|guion|escucha)/.test(aqui) ? 'practica.html'
    : /^iney/.test(aqui) ? 'iney.html' : 'estudio.html';

  /* Lo que se guarda queda solo en este navegador (localStorage): sin cuentas ni servidor */
  const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const lee = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
  window.KM = { guarda, lee };

  const cab =
    SIMBOLOS +
    '<a class="saltar" href="#contenido">Saltar al contenido</a>' +
    '<header class="cab"><div class="cab-in">' +
      '<a class="marca" href="index.html">' +
        '<img src="img/marca/simbolo.svg" alt="" width="556" height="615">' +
        '<span><b>Wiñokintun</b><b>mapuzugun mew</b></span></a>' +
      '<nav class="pestanas" aria-label="Secciones del sitio">' +
        PESTANAS.map(([h, t, s, vb, es]) =>
          `<a href="${h}"${h === activa ? ' aria-current="page"' : ''}><svg viewBox="${vb}" aria-hidden="true"><use href="#${s}"/></svg><span>${t}${es ? `<small>${es}</small>` : ''}</span></a>`).join('') +
      '</nav>' +
    '</div></header>' +
    '<div class="nimin" aria-hidden="true"></div>';
  document.currentScript.insertAdjacentHTML('afterend', cab);

  /* Pie: los dos correos de Cristian. El enlace para escribir se arma al cargar. */
  const CORREOS = ['cristian.milla@ug.uchile.cl', 'cristian.milla89@gmail.com'];
  const pie =
    '<div class="nimin abajo" aria-hidden="true"></div>' +
    '<footer class="pie">' +
      '<img class="pie-logo" src="img/marca/logo-horizontal-blanco.svg" alt="Wiñokintun mapuzugun mew. Kimelfe: Milla Kurvñanko" width="1634" height="616" loading="lazy" decoding="async">' +
      '<p class="pie-nombre">Kimelfe: <b>Cristian Milla Curiñanco</b></p>' +
      '<p>Taller de mapuzugun nivel básico · Grafemario Azümchefe</p>' +
      '<p class="pie-correos">' + CORREOS.map(c => `<a data-correo>${c}</a>`).join('') + '</p>' +
      '<p class="pie-creditos">Ilustraciones: Fiestóforo · Tipografía Alegreya · Las guías son gratuitas</p>' +
      '<p class="pie-voz" id="pie-voz"><button type="button" class="btn sec" aria-pressed="true">Voz del personaje: encendida</button></p>' +
      '<p class="pie-estado" id="pie-estado" role="status"></p>' +
    '</footer>';

  /* ---------- Guías: índice de secciones fijo y barra de avance ---------- */
  function initIndice() {
    const main = document.querySelector('main[data-guia]'); if (!main) return;
    const secs = [...main.querySelectorAll(':scope > section.bloque')].filter(s => s.querySelector('h2'));
    if (secs.length < 3) return;
    const titulo = s => { const h = s.querySelector('h2'); return [...h.childNodes].filter(n => n.nodeName !== 'SMALL').map(n => n.textContent).join('').trim(); };
    secs.forEach((s, i) => { if (!s.id) s.id = 'sec-' + (i + 1); });
    const nav = document.createElement('nav');
    nav.className = 'indice'; nav.setAttribute('aria-label', 'Secciones de esta guía');
    nav.innerHTML =
      '<div class="indice-barra" role="progressbar" aria-label="Avance en la guía" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>' +
      '<button type="button" class="indice-btn" aria-expanded="false" aria-controls="indice-lista">' +
        '<svg viewBox="0 0 235 244" aria-hidden="true"><use href="#cruz"/></svg>' +
        '<span class="indice-actual">Secciones</span><span class="indice-pct">0 %</span></button>' +
      '<ol id="indice-lista">' + secs.map(s => `<li><a href="#${s.id}">${titulo(s)}</a></li>`).join('') + '</ol>';
    main.prepend(nav);
    const btn = nav.querySelector('.indice-btn'), lista = nav.querySelector('ol'), barra = nav.querySelector('.indice-barra');
    const enlaces = [...lista.querySelectorAll('a')];
    const cierra = () => { nav.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', () => { const a = nav.classList.toggle('abierto'); btn.setAttribute('aria-expanded', a); });
    lista.addEventListener('click', e => { if (e.target.closest('a')) cierra(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cierra(); });
    document.addEventListener('click', e => { if (!nav.contains(e.target)) cierra(); });

    const guia = main.dataset.guia, nombre = document.title.split(' · ')[0];
    let espera = false, ultimo = -1, movido = false;
    const mide = () => {
      espera = false;
      const alto = document.documentElement.scrollHeight - innerHeight;
      const pct = alto > 0 ? Math.min(1, Math.max(0, scrollY / alto)) : 0;
      let k = 0;
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = i; });
      const p100 = Math.round(pct * 100);
      barra.firstElementChild.style.transform = `scaleX(${pct})`;
      barra.setAttribute('aria-valuenow', p100);
      nav.querySelector('.indice-pct').textContent = p100 + ' %';
      if (k !== ultimo) {
        ultimo = k;
        nav.querySelector('.indice-actual').textContent = titulo(secs[k]);
        enlaces.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      }
      /* «Sigue donde quedaste» y avance de cada guía */
      guarda('km-sigue', { href: aqui + '#' + secs[k].id, guia: nombre, seccion: titulo(secs[k]), pct: p100 });
      if (movido) { const av = lee('km-avance', {}); if ((av[guia] || 0) < p100) { av[guia] = p100; guarda('km-avance', av); } }
    };
    addEventListener('scroll', () => { movido = true; if (!espera) { espera = true; requestAnimationFrame(mide); } }, { passive: true });
    addEventListener('resize', mide);
    mide();
  }

  /* ---------- Marcos de witxal donde falta una imagen ---------- */
  function initMarcos() {
    document.querySelectorAll('.marco-witxal').forEach(m => {
      if (m.childElementCount) return;
      m.innerHTML = '<svg viewBox="0 0 311 336" aria-hidden="true"><use href="#rombo"/></svg><span aria-hidden="true">Imagen pendiente</span>';
    });
  }

  /* ---------- PWA: service worker y botón «Instalar app» ---------- */
  let aviso = null;
  function initPWA() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => {
        const e = document.getElementById('pie-estado');
        if (e) e.textContent = 'Lista para usar sin conexión.';
      }).catch(() => {});
    }
    const botones = () => document.querySelectorAll('[data-instalar]');
    const enApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    addEventListener('beforeinstallprompt', e => {
      e.preventDefault(); aviso = e;
      botones().forEach(b => { b.hidden = false; });
    });
    addEventListener('appinstalled', () => { aviso = null; botones().forEach(b => { b.hidden = true; }); });
    document.addEventListener('click', async e => {
      const b = e.target.closest('[data-instalar]'); if (!b || !aviso) return;
      aviso.prompt(); await aviso.userChoice; aviso = null; botones().forEach(x => { x.hidden = true; });
    });
    /* iPhone y iPad no muestran el aviso de instalación: se explica el camino a mano */
    const esApple = /iphone|ipad|ipod/i.test(navigator.platform || '') || (navigator.maxTouchPoints > 1 && /mac/i.test(navigator.platform || ''));
    if (!enApp && esApple) document.querySelectorAll('[data-instalar-ios]').forEach(x => { x.hidden = false; });
  }

  /* ---------- Voz del personaje: reacciona a las respuestas ----------
     Grabación real (audios/personaje-*.mp3, guion «Respuestas del personaje»). Suena solo después de que
     la persona responde o toca un botón. Se puede silenciar desde el pie de página (km-voz-personaje). */
  const VOZ_P = {
    bien: 'kumey', 'muy-bien': 'munha-kumey', mal: 'welulay', weza: 'munha-weza', 'ka-kine': 'ka-kine', pucha: 'fotxu-anay',
    pellelu: 'pellelu-take-tankun', 'fey-mutem': 'fey-mutem', despedida: 'kumey-pewkayal',
    'final-alto': 'munha-kumey-amuley-tami-mapuzugun-kine-afafan-tati-b',
    'final-medio': 'feley-kume-txipay-petu-muley-mi-pepikawal-tufachi-zugu-mew',
    'final-bajo': 'fotxu-anay'
  };
  const NUM_P = ['', 'kine', 'epu', 'kula', 'meli', 'kechu', 'kayu', 'regle', 'pura', 'aylla', 'mari'];
  const callado = () => { try { return localStorage.getItem('km-voz-personaje') === 'no'; } catch (e) { return false; } };
  let vozP = null;
  function tocaP(lista) {
    if (callado() || !lista.length) return;
    vozP = vozP || new Audio();
    let i = 0;
    const sig = () => { if (i < lista.length && !callado()) { vozP.src = 'audios/personaje-' + lista[i++] + '.mp3'; vozP.play().catch(() => {}); } };
    vozP.onended = sig; sig();
  }
  /* Nivel de una ronda, el mismo para la frase escrita y la voz: 9 de 10 o más, 5 de 10 o más, menos */
  const nivelP = (pts, total) => { const r = pts * 10 / Math.max(1, total || 10); return r >= 9 ? 'alto' : r >= 5 ? 'medio' : 'bajo'; };
  window.Personaje = {
    di: clave => tocaP(VOZ_P[clave] ? [VOZ_P[clave]] : []),
    nivel: nivelP,
    /* Al final de una ronda: el número que se ve en pantalla y la frase de su nivel */
    puntaje: (pts, total) => tocaP([NUM_P[pts], VOZ_P['final-' + nivelP(pts, total)]].filter(Boolean))
  };
  function initVozPersonaje() {
    const p = document.getElementById('pie-voz'); if (!p) return;
    const b = p.querySelector('button');
    const pinta = () => { const no = callado(); b.setAttribute('aria-pressed', String(!no)); b.textContent = no ? 'Voz del personaje: apagada' : 'Voz del personaje: encendida'; };
    b.addEventListener('click', () => {
      try { localStorage.setItem('km-voz-personaje', callado() ? 'si' : 'no'); } catch (e) {}
      pinta(); if (callado()) { if (vozP) vozP.pause(); } else Personaje.di('bien');
    });
    pinta();
  }

  /* ---------- Videos con dos versiones (ciudad o campo) ----------
     <div class="video-elige" data-base="videos/mari-mari"> con botones data-v="urbano|rural" y un <video>.
     El video no se guarda para usar sin conexión: pesa varios MB y se pide solo al darle play. */
  function initVideos() {
    document.querySelectorAll('.video-elige').forEach(caja => {
      const v = caja.querySelector('video'), base = caja.dataset.base;
      caja.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => {
        if (b.getAttribute('aria-pressed') === 'true') return;
        caja.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        v.pause(); v.poster = `${base}-${b.dataset.v}.webp`; v.src = `${base}-${b.dataset.v}.mp4`;
        v.setAttribute('aria-label', `${caja.dataset.titulo || 'Video'}, versión ${b.dataset.lugar || b.textContent.trim().replace(/\s+/g, ' ')}`);
        try { localStorage.setItem('km-video-lugar', b.dataset.v); } catch (e) {}
      }));
      /* Recuerda la versión elegida la última vez */
      let antes = null; try { antes = localStorage.getItem('km-video-lugar'); } catch (e) {}
      const b = antes && caja.querySelector(`[data-v="${antes}"]`);
      if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      v.addEventListener('error', () => {
        if (caja.querySelector('.video-sin-red')) return;
        caja.insertAdjacentHTML('beforeend', '<p class="nota video-sin-red">El video necesita conexión a internet.</p>');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const main = document.querySelector('main'); if (main && !main.id) main.id = 'contenido';
    document.body.insertAdjacentHTML('beforeend', pie);
    document.querySelectorAll('a[data-correo]').forEach(a => { a.href = 'mailto:' + a.textContent.trim(); });
    initMarcos(); initIndice(); initPWA(); initVozPersonaje(); initVideos();
  });
})();
