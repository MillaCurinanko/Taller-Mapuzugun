/* Wiñokintun mapuzugun mew · Una sesión, una sola entrada, cuatro pasos:
   La sesión 1 empieza por los sonidos y sigue con la conversación y sus preguntas (Ruta.pasosDe).
   1 Escucha  la conversación; el texto aparece después de oír cada turno
   2 Fíjate   una idea por pantalla y después las preguntas, de a una
   3 Ejercita el motor de apoyo.js (escucha, arma y responde)
   4 Dilo     eliges un papel y conversas en voz alta; nadie califica
   Dirección: sesion.html#<sesión>-<paso>. El avance lo guarda avance.js. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mezcla = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const FOTO = { Sayen: 'sayen', Txewa: 'txewa', Kuche: 'kuche', 'Fücha': 'fucha' };
  const cara = (q, t = 56) => `<img src="img/guia/${FOTO[q]}.jpg" alt="" width="${t}" height="${t}">`;
  const { UNIDADES, SESIONES } = Ruta;
  const caja = $('#paso'), juego = $('#ap-juego');
  let D, ACT, s, info, PASOS, paso = 0, vuelta = 0;

  /* ---------- Voz: un solo audio a la vez; `vuelta` invalida lo que quedó pendiente ---------- */
  const voz = new Audio();
  let espera;
  function calla() {
    vuelta++; clearTimeout(espera);
    voz.onended = voz.onerror = null; voz.pause();
    $$('.suena').forEach(b => b.classList.remove('suena'));
    Apoyo.calla();
  }
  function suena(a, fin, boton) {
    const v = vuelta;
    let listo = false;
    const acaba = ok => { if (listo || v !== vuelta) return; listo = true; if (boton) boton.classList.remove('suena'); if (fin) fin(ok); };
    if (boton) boton.classList.add('suena');
    voz.src = 'audios/' + a; voz.onended = () => acaba(true); voz.onerror = () => acaba(false);
    voz.play().catch(() => acaba(false));
  }
  const oir = x => x.a ? `<button type="button" class="oir" data-a="${esc(x.a)}" aria-label="Escuchar: ${esc(x.mz)}"></button>` : '<span class="sin-voz" aria-hidden="true"></span>';
  const conOir = c => $$('.oir[data-a]', c).forEach(b => b.addEventListener('click', () => {
    const sonaba = b.classList.contains('suena');
    calla(); if (!sonaba) suena(b.dataset.a, null, b);
  }));

  /* ---------- Costado: dónde estoy ---------- */
  function lado() {
    const p = Ruta.pasos(info.n), u = UNIDADES[info.g - 1];
    $('#lado').classList.toggle('en-curso', paso > 0);
    $('#lado').innerHTML = `<a class="ss-salir" href="estudio.html#unidad-${info.g}"><span aria-hidden="true">✕</span> Salir<span class="solo-lector"> y volver a la unidad ${info.g}</span></a>` +
      `<p class="ss-donde">Unidad ${info.g} · <span lang="arn">${u.t}</span></p>` +
      `<h1><small>Sesión ${info.n} de 15</small><span${info.arn ? ' lang="arn"' : ''}>${esc(info.t)}</span></h1>` +
      `<p class="ss-meta">${esc(info.meta)}</p>` + Ruta.figura(p.filter(Boolean).length / 4) +
      '<ol class="ss-pasos" aria-label="Pasos de la sesión">' + PASOS.map(([t, d], k) =>
        `<li class="${p[k] ? 'si' : ''}"><a href="${Ruta.href(info.n, k + 1).split('.html')[1]}"${k === paso ? ' aria-current="step"' : ''}><i aria-hidden="true">${p[k] ? '✓' : k + 1}</i><span><b>${t}</b><small>${d}</small></span>${p[k] ? '<span class="solo-lector">, hecho</span>' : ''}</a></li>`).join('') + '</ol>';
  }
  const hecho = () => { Ruta.marca(info.n, paso); lado(); };
  const ve = k => { location.hash = info.n + '-' + (k + 1); };
  const sigue = () => { hecho(); ve(paso + 1); };
  const foco = c => { const h = $('h2', c); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };

  /* ---------- La conversación en globos (pasos 1 y 4) ---------- */
  const lugar = q => s.escena[0].quien === q ? '' : ' der';
  /* `imagen` = [archivo, texto alternativo, leyenda]: lo que la persona señala al hablar. */
  const dibujo = im => im ? `<figure class="ss-senala"><img src="${im[0]}" alt="${esc(im[1])}" width="576" height="480"><figcaption>${esc(im[2])}</figcaption></figure>` : '';
  const globo = (t, i, dentro, cls = '') => `<li class="ss-turno${lugar(t.quien)}${cls}" data-i="${i}">${cara(t.quien)}<div class="ss-globo"><small>${t.quien}</small>${dibujo(t.imagen)}${dentro}</div></li>`;

  /* ---------- 1 · Escucha ---------- */
  function escucha() {
    const roles = [...new Set(s.escena.map(t => t.quien))], muda = !s.escena.some(t => t.a);
    const quienes = s.contexto || (s.n === 2 ? 'Sayen saluda a Kuche, una mujer mayor. Kuche le responde a Sayen.'
      : muda ? 'Escucha la pregunta y lee cómo se presentan Sayen y Txewa.'
        : `${s.escena[0].quien} inicia la conversación con ${roles.slice(1).join(' y ')}.`);
    caja.innerHTML = `<h2>${muda ? 'Una conversación para leer' : 'Escucha la conversación'}</h2><p class="ss-guia">${quienes}${muda ? '' : ' Primero oye. El texto aparece después de cada voz.'}</p>` +
      (muda ? lista(s.ejemplos.slice(0, 1)) : '') +
      `<div class="ss-mando"><button type="button" class="es-oir" id="todo"><span aria-hidden="true"></span><b>${muda ? 'Leer por turnos' : 'Escuchar'}</b></button>` +
      '<label class="ss-es"><input type="checkbox" id="ver-es"> Ver español</label></div>' +
      '<ol class="ss-escena" id="escena">' + s.escena.map((t, i) => globo(t, i,
        `<b class="mz" lang="arn">${esc(t.mz)}</b><span class="es">${esc(t.es)}</span>` + (t.a ? oir(t) : '<em>Lee esta frase en voz alta.</em>'), muda ? '' : ' tapada')).join('') + '</ol>' +
      (muda ? '' : '<p class="ss-destapa"><button type="button" class="btn enlace" id="destapa">Mostrar todo el texto</button></p>') +
      '<div class="ss-pie"><button type="button" class="btn grande" id="continua" hidden>Continuar</button><button type="button" class="btn sec grande" id="sig">' + (s.oido ? 'Siguiente' : 'Seguir: Fíjate') + '</button></div>';
    const li = i => $(`#escena [data-i="${i}"]`), todo = $('#todo'), continua = $('#continua');
    const destapa = i => { li(i).classList.remove('tapada'); if (!$('.tapada', caja)) { const d = $('#destapa'); if (d) d.parentNode.remove(); } };
    const listo = () => { if (!s.oido) hecho(); $('#sig').classList.remove('sec'); };
    const rotulo = t => { $('b', todo).textContent = t; };
    function para() { calla(); $$('.ahora', caja).forEach(x => x.classList.remove('ahora')); continua.hidden = true; todo.classList.remove('suena'); rotulo(muda ? 'Leer por turnos' : 'Escuchar otra vez'); }
    function turno(i) {
      $$('.ahora', caja).forEach(x => x.classList.remove('ahora'));
      if (i >= s.escena.length) { para(); return listo(); }
      const v = vuelta, l = li(i), t = s.escena[i];
      l.classList.add('ahora'); l.scrollIntoView({ block: 'nearest' });
      const aMano = () => { destapa(i); continua.hidden = false; continua.onclick = () => { continua.hidden = true; turno(i + 1); }; continua.focus({ preventScroll: true }); };
      if (!t.a) return aMano();
      suena(t.a, ok => {
        $('.oir', l).classList.remove('suena');
        if (!ok) return aMano();
        destapa(i); espera = setTimeout(() => v === vuelta && turno(i + 1), 650);
      }, $('.oir', l));
    }
    todo.onclick = () => {
      const estaba = todo.classList.contains('suena');
      para();
      if (!estaba) { todo.classList.add('suena'); rotulo('Detener'); turno(0); }
    };
    $$('#escena .oir').forEach(b => b.addEventListener('click', () => {
      const i = +b.closest('li').dataset.i, sonaba = b.classList.contains('suena');
      para(); if (!sonaba) suena(b.dataset.a, () => { destapa(i); if (!$('.tapada', caja)) listo(); }, b);
    }));
    conOir($('.ss-ejemplos', caja) || document.createElement('i'));
    $('#ver-es').onchange = e => $('#escena').classList.toggle('con-es', e.target.checked);
    if ($('#destapa')) $('#destapa').onclick = () => s.escena.forEach((_, i) => destapa(i));
    $('#sig').onclick = s.oido ? sobreLaConversacion : sigue;
  }

  /* ---------- 2 · Fíjate ---------- */
  function lista(xs) {
    return '<ul class="ss-ejemplos">' + xs.map(x => `<li>${oir(x)}<div><b class="mz" lang="arn">${esc(x.mz)}</b><span class="es">${esc(x.es)}</span></div></li>`).join('') + '</ul>';
  }
  const muestraModelo = m => `<div class="ss-turno">${cara(m.quien)}<div class="ss-globo"><small>${m.quien}</small><b class="mz" lang="arn">${esc(m.mz)}</b>${m.a ? oir(m) : ''}</div></div>` + parr(m.es);
  const parr = t => `<p>${esc(t)}</p>`;
  const PERSONA = [['p-inche', '●'], ['p-eymi', '■'], ['p-fey', '▲']];
  function laminas() {
    const L = [];
    if (s.antes) {
      L.push('<h2>¿Quién habla?</h2>' + parr(s.antes[0]) + '<div class="ss-tabla"><table><caption>Pronombres personales</caption><thead><tr><th>Persona</th><th>Singular</th><th>Dual</th><th>Plural</th></tr></thead><tbody>' +
        s.pronombres.map(([p, ...f], k) => `<tr class="${PERSONA[k][0]}"><th scope="row"><span aria-hidden="true">${PERSONA[k][1]}</span> ${esc(p)}</th>${f.map(x => `<td lang="arn">${esc(x)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>');
      L.push('<h2>Del infinitivo al indicativo</h2>' + parr(s.antes[1]) + parr(s.antes[2]));
      L.push('<h2>La misma acción, tres personas</h2>' + lista(s.verbos) + parr(s.antes[3]));
    }
    const muda = !s.escena.some(t => t.a);
    L.push(`<h2>${esc(s.concepto)}</h2>` + parr(s.pista) + lista(muda ? s.ejemplos.slice(1) : s.ejemplos));
    const m = s.modelo;
    L.push('<h2>Observa</h2>' + parr(s.observa) + (m ? muestraModelo(m) : ''));
    if (s.serie) L.push('<h2>Los números del 1 al 10</h2><ol class="ss-numeros" lang="arn">' + s.serie.map(x => `<li>${esc(x)}</li>`).join('') + '</ol>');
    return L.map(h => ({ h })).concat(ACT[s.n - 1].map(([p, ...o], k) => ({ p, o, c: s.comentarios && s.comentarios[k] })));
  }
  const fijate = () => recorre(laminas(), 'Seguir: Ejercita');

  /* ---------- Sesión 1: primero los sonidos, después la conversación con sus preguntas ---------- */
  function sonidos() {
    const L = [`<h2>${esc(s.concepto)}</h2>` + parr(s.pista) + `<ul class="ss-letras" lang="arn">${s.ejemplos.map(x => `<li>${esc(x.letra)}</li>`).join('')}</ul>`];
    const [cab, ...filas] = s.grafemarios;
    L.push('<h2>Cómo escribimos los sonidos</h2>' + parr(s.observa) + '<div class="ss-tabla ss-graf"><table><caption>Estos cuatro sonidos se escriben distinto en cada grafemario</caption><thead><tr>' +
      cab.map(t => `<th scope="col">${esc(t)}</th>`).join('') + '</tr></thead><tbody>' + filas.map(f => `<tr>${f.map(t => `<td lang="arn">${esc(t)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>');
    s.ejemplos.forEach(x => L.push(`<h2 class="ss-letra"><span lang="arn">${esc(x.letra)}</span></h2>` + lista([x]) + parr(x.explica)));
    recorre(L.map(h => ({ h })).concat(s.oido.map(([mz, a, b, c, com]) =>
      ({ p: 'Escucha la palabra. ¿Cuál de estos sonidos tiene?', o: [a, b, c], letras: true, c: com, voz: [s.ejemplos.find(x => x.mz === mz)] }))), 'Seguir: Escucha');
  }
  function sobreLaConversacion() {
    const m = s.modelo;
    const L = [{ h: '<h2>Una pregunta para seguir aprendiendo</h2>' + muestraModelo(m) },
      { h: '<h2>Vuelve a escuchar la conversación</h2>' + parr('A continuación aparecerán unas preguntas sobre lo que dicen Sayen y Txewa.'), voz: s.escena }];
    recorre(L.concat(ACT[s.n - 1].map(([p, ...o], k) => ({ p, o, c: s.comentarios[k], voz: s.escena, imagen: p.includes('«casa»') ? [...s.escena.find(t => t.imagen).imagen.slice(0, 2), ''] : null }))), 'Seguir: Ejercita', escucha);
  }

  /* Una lámina o una pregunta por pantalla. `voz` son los audios que se pueden volver a oír ahí mismo. */
  function recorre(L, fin, antes) {
    let k = 0;
    function pinta() {
      calla();
      const x = L[k], ultima = k === L.length - 1;
      caja.innerHTML = `<div class="ss-cuenta"><span>${k + 1} de ${L.length}</span><div class="pr-barra" role="progressbar" aria-label="Avance del paso" aria-valuemin="0" aria-valuemax="${L.length}" aria-valuenow="${k + 1}"><i style="width:${100 * (k + 1) / L.length}%"></i></div></div>` +
        '<div class="ss-lamina">' + (x.p ? `<h2 class="ss-preg">${esc(x.p)}</h2>${dibujo(x.imagen)}${otraVez(x)}<div class="pr-opciones">` + mezcla(x.o.map((o, j) => [o, j])).map(([o, j]) =>
          `<button type="button" class="pr-op${x.letras || Apoyo.esMz(o, D) ? ' mz" lang="arn' : ''}" data-j="${j}">${esc(o)}</button>`).join('') + '</div><div class="pr-fb" role="status" aria-live="polite"></div>' : x.h + otraVez(x)) + '</div>' +
        `<div class="ss-pie">${k || antes ? '<button type="button" class="btn sec grande" id="ant">Atrás</button>' : ''}<button type="button" class="btn grande" id="sig"${x.p ? ' hidden' : ''}>${ultima ? fin : L[k + 1].p && !x.p ? 'Ir a las preguntas' : 'Siguiente'}</button></div>`;
      conOir(caja);
      if (x.voz) { $('#otra-vez').onclick = () => oirSerie(x.voz); if (x.p && x.voz.length === 1) oirSerie(x.voz); }
      $$('.pr-op', caja).forEach(b => b.addEventListener('click', () => {
        if (x.voz) calla();
        const bien = b.dataset.j === '0', fb = $('.pr-fb', caja);
        b.classList.add(bien ? 'ok' : 'mal'); b.disabled = true;
        fb.innerHTML = bien ? `<p class="pr-res ok"><b lang="arn">¡Kümey!</b> ${esc(x.c || 'Prueba decirlo en voz alta.')}</p>` : '<p class="pr-res casi"><b lang="arn">Welulay.</b> No es esa. Prueba con otra.</p>';
        if (window.Personaje) Personaje.di(bien ? 'bien' : 'mal');
        if (bien) { $$('.pr-op', caja).forEach(o => { o.disabled = true; }); $('#sig').hidden = false; $('#sig').focus({ preventScroll: true }); $('.ss-pie', caja).scrollIntoView({ block: 'nearest' }); }
      }));
      if (k || antes) $('#ant').onclick = () => { if (!k) { calla(); antes(); foco(caja); return; } k--; pinta(); };
      $('#sig').onclick = () => { if (ultima) return sigue(); k++; pinta(); };
      foco(caja); scrollTo({ top: 0, behavior: 'instant' });
    }
    pinta();
  }
  const otraVez = x => x.voz ? `<p><button type="button" class="es-oir" id="otra-vez"><span aria-hidden="true"></span><b>${x.voz.length > 1 ? 'Escuchar la conversación' : 'Escuchar'}</b></button></p>` : '';
  function oirSerie(xs) {
    const b = $('#otra-vez'), sonaba = b.classList.contains('suena'), rotulo = $('b', b);
    const reposo = xs.length > 1 ? 'Escuchar la conversación' : 'Escuchar';
    calla(); rotulo.textContent = reposo;
    if (sonaba) return;
    const v = vuelta;
    b.classList.add('suena'); rotulo.textContent = 'Detener';
    (function toca(i) {
      if (i >= xs.length) { b.classList.remove('suena'); rotulo.textContent = reposo; return; }
      suena(xs[i].a, () => { espera = setTimeout(() => v === vuelta && toca(i + 1), i + 1 < xs.length ? 550 : 0); });
    })(0);
  }

  /* ---------- 3 · Ejercita ---------- */
  function ejercita() {
    caja.hidden = true; caja.innerHTML = ''; juego.hidden = false;
    Apoyo.sesion(D, info.g, info.n, { listo: hecho, seguir: () => ve(3) });
  }

  /* ---------- 4 · Dilo ---------- */
  function dilo() {
    const roles = [...new Set(s.escena.map(t => t.quien))];
    caja.innerHTML = '<h2>Elige tu papel</h2><p class="ss-guia">La otra persona te habla. Cuando te toque, verás en español qué decir. Recuerda cómo se dice antes de mirar.</p>' +
      '<div class="ss-roles">' + roles.map(r => `<button type="button" data-r="${r}">${cara(r, 112)}<b>Hablar como ${r}</b></button>`).join('') + '</div>';
    $$('.ss-roles button', caja).forEach(b => b.addEventListener('click', () => ensayo(b.dataset.r)));
  }
  function ensayo(rol) {
    caja.innerHTML = `<h2>Hablas como ${rol}</h2><ol class="ss-escena con-es" id="escena"></ol><div id="mi-turno"></div>`;
    const escena = $('#escena'), mio = $('#mi-turno');
    foco(caja);
    const pone = (t, i) => {
      escena.insertAdjacentHTML('beforeend', globo(t, i, `<b class="mz" lang="arn">${esc(t.mz)}</b><span class="es">${esc(t.es)}</span>` + (t.a ? oir(t) : ''), t.quien === rol ? ' mio' : ''));
      const l = escena.lastElementChild; conOir(l); return l;
    };
    function turno(i) {
      calla(); mio.innerHTML = '';
      if (i >= s.escena.length) return cierre();
      const t = s.escena[i], v = vuelta;
      const boton = (txt, f) => { mio.innerHTML = `<div class="ss-pie"><button type="button" class="btn grande">${txt}</button></div>`; $('button', mio).onclick = f; mio.scrollIntoView({ block: 'nearest' }); };
      if (t.quien !== rol) {
        const l = pone(t, i);
        if (!t.a) return boton('Continuar', () => turno(i + 1));
        l.scrollIntoView({ block: 'nearest' });
        return suena(t.a, () => { espera = setTimeout(() => v === vuelta && turno(i + 1), 500); boton('Continuar', () => turno(i + 1)); }, $('.oir', l));
      }
      mio.innerHTML = `<div class="ss-toca"><p class="ss-cuenta-t">Te toca hablar. Di en mapuzugun:</p><p class="ss-di">${esc(t.es)}</p>` +
        `<div class="ss-ayuda" id="ayuda"><button type="button" class="btn sec">Ver cómo se dice</button></div>` +
        '<p class="ss-nota">Dilo en voz alta, a tu ritmo. Nadie califica cómo suenas.</p>' +
        '<button type="button" class="btn sol grande" id="dije">Ya lo dije</button></div>';
      $('#ayuda button').onclick = () => { $('#ayuda').innerHTML = `${t.a ? oir(t) : ''}<b class="mz" lang="arn">${esc(t.mz)}</b>`; conOir($('#ayuda')); };
      $('#dije').onclick = () => { pone(t, i); turno(i + 1); };
      mio.scrollIntoView({ block: 'nearest' }); 
    }
    function cierre() {
      const otro = [...new Set(s.escena.map(t => t.quien))].find(r => r !== rol);
      mio.innerHTML = `<div class="ss-pie"><button type="button" class="btn sec grande" id="cambia">Ahora como ${otro}</button><button type="button" class="btn grande" id="termina">Terminar la sesión</button></div>`;
      $('#cambia').onclick = () => { calla(); ensayo(otro); scrollTo({ top: 0, behavior: 'instant' }); };
      $('#termina').onclick = () => { calla(); hecho(); completa(); };
      mio.scrollIntoView({ block: 'nearest' });
    }
    turno(0);
  }

  /* ---------- Sesión completa ---------- */
  function completa() {
    const f = Ruta.foto(), p = Ruta.pasos(info.n), faltan = p.map((x, k) => x ? -1 : k).filter(k => k >= 0);
    const u = f.lista.filter(x => x.g === info.g), unidad = u.every(x => x.hecha), sig = SESIONES[info.n];
    const todo = !faltan.length;
    caja.innerHTML = `<div class="ss-fin">${Ruta.figura(todo ? .75 : p.filter(Boolean).length / 4)}` +
      `<h2>${!todo ? 'Ya conversaste en mapuzugun' : f.hechas === 15 ? '¡Completaste Básico 1!' : unidad ? `¡Completaste la unidad ${info.g}!` : `Tejiste la sesión ${info.n}`}</h2>` +
      `<p class="ss-logro">${esc(s.logro)}</p>` +
      (todo ? `<p>Llevas ${f.hechas} de 15 sesiones de Básico 1.</p>` : `<p>Para completar la figura te falta: ${faltan.map(k => PASOS[k][0]).join(', ')}.</p>`) +
      '<div class="ss-pie">' + (!todo ? `<a class="btn grande" href="#${info.n}-${faltan[0] + 1}">Ir a «${PASOS[faltan[0]][0]}»</a>`
        : sig ? `<a class="btn grande" href="#${sig.n}">Empezar la sesión ${sig.n}</a>` : '<a class="btn grande" href="practica.html">Ir a Práctica</a>') +
      `<a class="btn sec grande" href="estudio.html#unidad-${info.g}">Ver mi ruta</a></div>` +
      `<div class="ss-mas"><h3>Si quieres seguir practicando</h3><p>${esc(s.dupla)}</p></div></div>`;
    if (todo) requestAnimationFrame(() => setTimeout(() => $('.ss-fin .figura').style.setProperty('--p', 1), 250));
    foco(caja); scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---------- Dirección ---------- */
  function abre() {
    calla();
    const [, n, k] = location.hash.match(/^#(\d+)(?:-(\d))?$/) || [];
    const otra = info; info = SESIONES[(+n || 1) - 1] || SESIONES[0]; PASOS = Ruta.pasosDe(info.n);
    s = D.guias.flatMap(g => g.taller).find(x => x.n === info.n);
    const p = Ruta.abre(info.n);
    paso = k >= 1 && k <= 4 ? k - 1 : Math.max(0, p.indexOf(0));
    document.title = `Sesión ${info.n} · ${info.t} · ${PASOS[paso][0]}`;
    juego.hidden = true; juego.innerHTML = ''; caja.hidden = false;
    lado();
    (s.oido ? [sonidos, escucha, ejercita, dilo] : [escucha, fijate, ejercita, dilo])[paso]();
    if (otra) { scrollTo({ top: 0, behavior: 'instant' }); foco(paso === 2 ? juego : caja); }
  }
  Promise.all(['datos/basico1.json', 'datos/actividades.json'].map(u => fetch(u).then(r => r.json()))).then(([d, a]) => {
    D = d; ACT = a;
    addEventListener('hashchange', abre); addEventListener('pagehide', calla);
    abre();
  }).catch(e => { console.error(e); caja.innerHTML = '<p>No se pudo cargar la sesión. Revisa la conexión y vuelve a abrirla.</p>'; });
})();
