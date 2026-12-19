/* Kimeltun mapuzugun · PRÁCTICA
   Sesiones de 5 a 7 minutos, una tarea por pantalla y respuesta inmediata.
   - Solo entra lo que está en las guías 1 a 4 (practica-datos.js) y pasa la revisión contra
     datos/*.json: cada palabra debe estar en el banco de datos, o ser la forma regular de un
     verbo validado y sin dudas abiertas.
   - Oír antes de leer, recordar antes de ver, repaso espaciado (cajas de Leitner en este navegador).
   - Los audios son voces reales (audios/lista.json). Sin archivo se muestra «audio pendiente».
     Nunca se usa voz sintética y nunca se califica la pronunciación: te grabas y comparas.
   - Sin cuentas ni servidor: todo queda en localStorage. Sin rachas ni castigos. */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const BANCO = window.PRACTICA_BANCO || [];
  if (!BANCO.length || (!$('#pr-inicio') && !$('#guion'))) return;

  const CLAVE = 'km-practica';
  const NUEVOS = 6;            // elementos nuevos por sesión (la regla del taller permite hasta 10)
  const REPASO = 6;            // elementos de repaso por sesión
  const MAX_TAREAS = 18;       // unas 18 tareas de 20 segundos: entre 5 y 7 minutos
  const DIAS = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };   // días hasta el próximo repaso, por caja
  const HOY = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
  const PID = ['inche', 'eymi', 'fey'], FIG = ['●', '■', '▲'], PRON = ['iñche', 'eymi', 'fey'];
  const ETQ = { raiz: 'raíz', est: 'estado', neg: 'negación' };

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const baraja = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  /* Para comparar respuestas escritas: se aceptan inche / iñche y la grafía anterior de kutxan, txipantu y wenhüy */
  const norm = s => String(s || '').toLowerCase().normalize('NFC').replace(/[¿?¡!.,;:«»"“”()]/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/(^|[^a-zñü])inch(?=e|iñ|iw)/g, '$1iñch').replace(/kütxan/g, 'kutxan').replace(/txipantü/g, 'txipantu').replace(/wenüy/g, 'wenhüy');

  /* ---------- Estado guardado en este navegador ---------- */
  const leeE = () => { try { return Object.assign({ items: {}, sesiones: 0, mision: null, mudo: false, vibra: true, armadas: [] }, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch (e) { return { items: {}, sesiones: 0, mision: null, mudo: false, vibra: true, armadas: [] }; } };
  /* La voz del personaje reacciona (¡Kümey! / Welulay), salvo en el modo sin sonido */
  const reacciona = bien => { if (!E.mudo && window.Personaje) Personaje.di(bien ? 'bien' : 'mal'); };
  let E = leeE();
  const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (e) {} };
  const vibra = () => { if (E.vibra && navigator.vibrate) { try { navigator.vibrate(35); } catch (e) {} } };

  /* ---------- Revisión contra el banco de datos ---------- */
  const plano = s => String(s || '').toLowerCase().replace(/(^|[^a-zñü])inch(?=e|iñ|iw)/g, '$1iñch')
    .replace(/\([^)]*\)|«[^»]*»/g, ' ').replace(/[^a-zñü ]+/g, ' ').replace(/\s+/g, ' ').trim();
  let PALABRAS = new Set(), REGULARES = new Set(), AUDIOS = {}, UNIDADES = [], FUERA = [], FRASES = [];

  /* datos/practica.json lo escribe scripts/exportar_datos.py desde el Excel maestro: las palabras de las
     entradas sin dudas abiertas y los verbos sin dudas (raíz, vocal o consonante, estado) */
  function indice(d) {
    PALABRAS = new Set(d.palabras);
    d.verbos.forEach(([raiz, final, est]) => {
      const tras = ['n', 'ymi', 'y'], fin = final === 'c' ? ['ün', 'imi', 'i'] : tras;
      fin.forEach(x => REGULARES.add(raiz + x));
      tras.forEach(x => REGULARES.add(raiz + 'la' + x));
      if (est) tras.forEach(x => { REGULARES.add(raiz + est + x); REGULARES.add(raiz + est + 'la' + x); });
    });
  }
  /* Devuelve las palabras de una frase que no están respaldadas por el banco de datos */
  const faltan = mz => plano(mz).split(' ').filter(w => w && !PALABRAS.has(w) && !REGULARES.has(w));
  const fichas = p => p.split('|').map(txt => {
    const [v, m] = txt.split(':');
    return m === undefined ? { v, t: 'raiz' } : m === 'e' ? { v, t: 'est' } : m === 'n' ? { v, t: 'neg' } : { v, t: 'pers', p: +m };
  });

  function prepara() {
    FUERA = [];
    UNIDADES = BANCO.map(u => {
      const items = u.items.map(([id, mz, es]) => ({ id, mz, es, u: u.id })).filter(i => {
        const f = faltan(i.mz);
        if (f.length) FUERA.push({ u, mz: i.mz, es: i.es, id: i.id, f });
        return !f.length;
      });
      const armar = (u.armar || []).map(a => a.t === 'fichas'
        ? { t: 'fichas', piezas: fichas(a.p), mz: fichas(a.p).map(x => x.v).join(''), es: a.es }
        : { t: 'palabras', piezas: a.mz.replace(/[¿?.]/g, '').split(' ').map(v => ({ v, t: 'pal' })), mz: a.mz, es: a.es })
        .filter(a => !faltan(a.mz).length);
      let dialogo = null;
      if (u.dialogo) {
        const lineas = u.dialogo.lineas.map(([rol, mz, es, alt], k) => {
          if (!faltan(mz).length) return { rol, mz, es, id: `${u.id}-d${k + 1}` };
          if (alt && !faltan(alt[0]).length) return { rol, mz: alt[0], es: alt[1], id: `${u.id}-d${k + 1}` };
          return null;
        });
        /* El diálogo se usa hasta la primera línea que no pasa la revisión */
        const corte = lineas.indexOf(null), ok = corte < 0 ? lineas : lineas.slice(0, corte);
        if (ok.length >= 2) dialogo = { titulo: u.dialogo.titulo, lineas: ok };
      }
      return Object.assign({}, u, { items, armar, dialogo });
    }).filter(u => u.items.length);
  }

  function carga() {
    const trae = n => fetch(n).then(r => r.ok ? r.json() : Promise.reject(new Error(n)));
    const opcional = n => fetch(n).then(r => r.ok ? r.json() : null).catch(() => null);
    return Promise.all([trae('datos/practica.json'), opcional('audios/lista.json'), opcional('audios/frases.json')])
      .then(([d, lista, frases]) => {
        indice(d);
        (Array.isArray(lista) ? lista : []).forEach(f => { AUDIOS[String(f).replace(/\.[a-z0-9]+$/i, '')] = 'audios/' + f; });
        prepara();
        /* Una frase grabada sirve para cualquier tarea que diga lo mismo (pregunta y afirmación aparte) */
        FRASES = frases && Array.isArray(frases.frases) ? frases.frases : [];
        const clave = t => norm(String(t).replace(/…/g, ' ')) + (/\?/.test(t) ? '?' : '');
        const porTexto = {};
        FRASES.filter(f => !f.voz).forEach(f => { porTexto[clave(f.mz)] = porTexto[clave(f.mz)] || 'audios/' + f.archivo; });
        /* Frases con espacio (Iñche ___ pigen) se grabaron con un ejemplo: frases.json dice a qué tareas sirven */
        FRASES.forEach(f => (f.practica || []).forEach(id => { AUDIOS[id] = AUDIOS[id] || 'audios/' + f.archivo; }));
        UNIDADES.forEach(u => [...u.items, ...(u.dialogo ? u.dialogo.lineas : [])].forEach(i => {
          if (!AUDIOS[i.id] && porTexto[clave(i.mz)]) AUDIOS[i.id] = porTexto[clave(i.mz)];
        }));
      });
  }

  /* ---------- Guion de grabación (guion.html) ---------- */
  function guion() {
    const g = $('#guion');
    const fila = (id, mz, es, estado) => `<tr><td class="mz">${esc(mz)}</td><td>${esc(es)}</td><td><code>${esc(id)}.mp3</code></td><td>${estado}</td></tr>`;
    const audio = id => AUDIOS[id] ? '<span class="sello val">grabado</span>' : '<span class="sello resp">pendiente</span>';
    const total = UNIDADES.reduce((n, u) => n + u.items.length + (u.dialogo ? u.dialogo.lineas.length : 0), 0);
    const hechos = UNIDADES.reduce((n, u) => n + u.items.filter(i => AUDIOS[i.id]).length + (u.dialogo ? u.dialogo.lineas.filter(l => AUDIOS[l.id]).length : 0), 0);
    $('#guion-resumen').textContent = `${hechos} de ${total} audios grabados. ${FUERA.length} formas de las guías quedan fuera de la práctica.`;
    /* Para revisar la grabación: cada línea del guion de la guía con su audio */
    const grupos = [...new Set(FRASES.map(f => f.grupo || 'Guía 1'))];
    const revisa = grupos.map((gr, k) => `<section class="bloque"${k ? '' : ' id="revisar-audios"'}><h2>Audios grabados: ${esc(gr)}<small>Escucha cada uno y avisa si alguno no calza con su frase</small></h2>` +
      '<ol class="rev-audios">' +
      FRASES.filter(f => (f.grupo || 'Guía 1') === gr).map(f => `<li><p><code>${esc(f.id)}</code> <span class="mz">${esc(f.mz)}</span></p><audio controls preload="none" src="audios/${esc(f.archivo)}"></audio></li>`).join('') +
      '</ol></section>').join('');
    g.innerHTML = revisa + UNIDADES.map(u =>
      `<section class="bloque"><h2>${esc(u.titulo)}<small>${esc(u.donde)}</small></h2><div class="tabla-ancha"><table class="tabla guion-tabla"><thead><tr><th>Di</th><th>Significa</th><th>Archivo</th><th>Audio</th></tr></thead><tbody>` +
      u.items.map(i => fila(i.id, i.mz.replace(/___/g, '(pausa)'), i.es, audio(i.id))).join('') +
      (u.dialogo ? u.dialogo.lineas.map(l => fila(l.id, `${l.rol}: ${l.mz.replace(/___/g, '(pausa)')}`, l.es, audio(l.id))).join('') : '') +
      '</tbody></table></div></section>').join('') +
      (FUERA.length ? '<section class="bloque"><h2>Fuera de la práctica<small>Están en las guías, pero no pasan la revisión contra el banco de datos</small></h2>' +
        '<div class="tabla-ancha"><table class="tabla"><thead><tr><th>Forma</th><th>Guía</th><th>Qué falta en el Excel</th></tr></thead><tbody>' +
        FUERA.map(x => `<tr><td class="mz">${esc(x.mz)}</td><td>${esc(x.u.donde)}</td><td class="mz">${esc(x.f.join(', '))}</td></tr>`).join('') +
        '</tbody></table></div><p class="nota">Cuando una forma se agregue al Excel maestro como validada (o se aclare la raíz del verbo) y se exporten los datos de nuevo, entra sola a la práctica.</p></section>' : '');
  }

  /* ---------- Sesión ---------- */
  const todos = () => UNIDADES.flatMap(u => u.items);
  const unidadDe = i => UNIDADES.find(u => u.id === i.u);
  function plan() {
    const st = E.items;
    const uNueva = UNIDADES.find(u => u.items.some(i => !st[i.id]));
    const nuevos = uNueva ? uNueva.items.filter(i => !st[i.id]).slice(0, Math.min(NUEVOS, 10)) : [];
    const vistos = todos().filter(i => st[i.id]);
    let repaso = vistos.filter(i => st[i.id].v <= HOY).sort((a, b) => st[a.id].c - st[b.id].c || st[a.id].v - st[b.id].v).slice(0, nuevos.length ? REPASO : 10);
    let libre = false;
    if (!nuevos.length && !repaso.length) { libre = true; repaso = [...vistos].sort((a, b) => st[a.id].c - st[b.id].c || st[a.id].v - st[b.id].v).slice(0, 8); }
    const u = uNueva || (repaso[0] && unidadDe(repaso[0])) || UNIDADES[0];
    return { u, nuevos, repaso, libre };
  }
  function arma(p) {
    const { u, nuevos, repaso } = p;
    const A = nuevos.map(i => ({ t: 'escucha', i }));
    const B = nuevos.map(i => ({ t: 'recuerda', i }));
    const R = repaso.map((i, k) => ({ t: k % 2 ? 'recuerda' : 'elige', i }));
    const pend = u.armar.filter(a => !E.armadas.includes(u.id + ':' + a.mz));
    const M = baraja(pend.length >= 2 ? pend : u.armar).slice(0, 2).map(a => ({ t: 'arma', a, u }));
    const paraDecir = (nuevos.length ? nuevos : repaso).filter(i => E.mudo ? !i.mz.includes('___') : true);
    const D = baraja(paraDecir).slice(0, 2).map(i => ({ t: E.mudo ? 'escribe' : 'di', i }));
    const G = u.dialogo ? [{ t: 'dialogo', u }] : [];
    const P = u.dupla ? [{ t: 'dupla', u, ej: (nuevos.length ? nuevos : repaso).slice(0, 3) }] : [];
    /* Se alternan los tipos: oír, armar, decir, recordar, repasar, diálogo y dupla */
    let seq = [...A.slice(0, 3), ...M.slice(0, 1), ...A.slice(3), ...D.slice(0, 1), ...B.slice(0, 3), ...R.slice(0, 2), ...G,
      ...B.slice(3), ...M.slice(1), ...R.slice(2), ...D.slice(1), ...P];
    while (seq.length > MAX_TAREAS) {
      const k = seq.map(x => x.t).lastIndexOf('elige');
      const j = k >= 0 ? k : seq.map(x => x.t).lastIndexOf('arma');
      if (j < 0) break;
      seq.splice(j, 1);
    }
    return seq;
  }

  let S = null;   // sesión en curso: { p, seq, k, repetidos }
  const marca = (id, bien) => {
    const a = E.items[id] || { c: 0, n: 0 };
    /* Si en esta sesión ya costó, se queda en la caja 1 aunque después salga bien: vuelve mañana */
    a.c = bien && !(S && S.repetidos.includes(id)) ? Math.min(5, a.c + 1) : 1;
    a.v = HOY + DIAS[a.c]; a.n = (a.n || 0) + 1;
    E.items[id] = a; guarda();
    if (!bien && S && !S.repetidos.includes(id)) { S.repetidos.push(id); S.seq.push({ t: 'recuerda', i: todos().find(x => x.id === id), otra: true }); }
  };
  const ve = id => { if (!E.items[id]) { E.items[id] = { c: 1, v: HOY + 1, n: 1 }; guarda(); } };

  const tarea = $('#pr-tarea');
  const sonido = (id, auto) => E.mudo ? '<p class="pr-mudo">Modo sin sonido: lee la frase.</p>'
    : AUDIOS[id] ? `<audio class="pr-audio" controls preload="auto" src="${esc(AUDIOS[id])}"${auto ? ' data-auto' : ''}></audio>`
    : '<p class="audio-pendiente">audio pendiente</p>';
  const cab = (tipo, pide, u) => `<p class="pr-tipo">${tipo}</p><h2 class="pr-pide" tabindex="-1">${pide}</h2>` + (u ? `<p class="pr-donde">Está en <a href="${u.href}">${esc(u.donde)}</a></p>` : '');
  const sig = (texto) => `<div class="pr-acciones"><button type="button" class="btn grande" id="pr-sig">${texto || 'Siguiente'}</button></div>`;
  const alSig = () => { const b = $('#pr-sig'); if (b) { b.addEventListener('click', avanza); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
  const opciones = (i, campo) => {
    const u = unidadDe(i);
    let otros = baraja(u.items.filter(x => x.id !== i.id && x[campo] !== i[campo]));
    if (otros.length < 2) otros = otros.concat(baraja(todos().filter(x => x.u !== i.u)));
    return baraja([i, ...otros.slice(0, 2)]);
  };

  const PINTA = {
    /* Oír antes de leer: con audio, la frase escrita aparece recién al responder */
    escucha(t) {
      const i = t.i, u = unidadDe(i), hay = !E.mudo && AUDIOS[i.id];
      const ops = opciones(i, 'es');
      tarea.innerHTML = cab(hay ? 'Escucha y elige' : 'Lee en voz alta y elige', esc(u.pide || '¿Qué significa?'), u) + sonido(i.id, true) +
        `<p class="pr-frase mz${hay ? ' oculta' : ''}" lang="arn">${esc(i.mz)}</p>` +
        `<div class="pr-opciones">${ops.map(o => `<button type="button" class="pr-op" data-id="${o.id}">${esc(o.es)}</button>`).join('')}</div><div class="pr-fb" role="status" aria-live="polite"></div>`;
      elige(i, () => { ve(i.id); $('.pr-frase', tarea).classList.remove('oculta'); }, `<b class="mz">${esc(i.mz)}</b> = ${esc(i.es)}`);
    },
    /* Repaso: del español al mapuzugun */
    elige(t) {
      const i = t.i, u = unidadDe(i), ops = opciones(i, 'mz');
      tarea.innerHTML = cab('Repaso · elige', '¿Cómo se dice?', u) + `<p class="pr-frase es-frase">«${esc(i.es)}»</p>` +
        `<div class="pr-opciones">${ops.map(o => `<button type="button" class="pr-op mz" data-id="${o.id}" lang="arn">${esc(o.mz)}</button>`).join('')}</div><div class="pr-fb" role="status" aria-live="polite"></div>`;
      elige(i, bien => marca(i.id, bien), `<b class="mz">${esc(i.mz)}</b> = ${esc(i.es)}` + sonido(i.id));
    },
    /* Recordar antes de ver la respuesta */
    recuerda(t) {
      const i = t.i, u = unidadDe(i);
      tarea.innerHTML = cab(t.otra ? 'Otra vez · recuerda' : 'Recuerda antes de ver', 'Dilo en mapuzugun, en voz alta o para ti', u) +
        `<p class="pr-frase es-frase">«${esc(i.es)}»</p><div class="pr-acciones"><button type="button" class="btn grande" id="pr-ver">Ver la respuesta</button></div><div class="pr-fb" role="status" aria-live="polite"></div>`;
      $('#pr-ver').addEventListener('click', () => {
        $('.pr-acciones', tarea).remove();
        $('.pr-fb', tarea).innerHTML = `<p class="pr-frase mz" lang="arn">${esc(i.mz)}</p>${sonido(i.id)}<p class="pr-pregunta">¿La recordaste?</p>` +
          '<div class="pr-dos"><button type="button" class="btn sec" data-r="0">Todavía no</button><button type="button" class="btn" data-r="1">Sí, la recordé</button></div>';
        $$('[data-r]', tarea).forEach(b => b.addEventListener('click', () => { const bien = b.dataset.r === '1'; marca(i.id, bien); if (bien) vibra(); avanza(); }));
        $('[data-r="1"]', tarea).focus({ preventScroll: true });
      });
    },
    /* Armar con fichas: raíz + sufijos, o las palabras de la frase en orden */
    arma(t) {
      const a = t.a, sol = a.piezas;
      let extra = [];
      if (a.t === 'fichas') {
        const pers = sol.find(x => x.t === 'pers'), cons = ['ün', 'imi', 'i'].includes(pers.v);
        const serie = cons ? ['ün', 'imi', 'i'] : ['n', 'ymi', 'y'];
        extra = serie.map((v, p) => ({ v, t: 'pers', p })).filter(x => x.p !== pers.p).slice(0, 2);
        const est = sol.find(x => x.t === 'est');
        if (est) extra.push({ v: est.v === 'le' ? 'küle' : 'le', t: 'est' });
      }
      let banco = baraja([...sol, ...extra]).map((f, k) => Object.assign({ k, puesta: false }, f));
      if (a.t === 'palabras' && banco.map(f => f.v).join(' ') === sol.map(f => f.v).join(' ') && banco.length > 1) banco.push(banco.shift());
      let puestas = [], intentos = 0, lista = false;
      const chip = f => {
        const cls = f.t === 'pers' ? `ficha pers p-${PID[f.p]}` : f.t === 'pal' ? 'ficha pal' : 'ficha ' + f.t;
        const etq = f.t === 'pers' ? `<span class="fig" aria-hidden="true">${FIG[f.p]}</span>${PRON[f.p]}` : f.t === 'pal' ? '' : ETQ[f.t];
        return `<button type="button" class="${cls} pr-ficha" data-k="${f.k}"><b>${f.t === 'raiz' || f.t === 'pal' ? esc(f.v) : '-' + esc(f.v)}</b>${etq ? `<small>${etq}</small>` : ''}</button>`;
      };
      tarea.innerHTML = cab(a.t === 'fichas' ? 'Arma con fichas' : 'Ordena la frase', `Arma: «${esc(a.es)}»`, t.u) +
        '<div class="pr-armado" id="pr-armado" aria-label="Tu respuesta"></div><p class="pr-rotulo">Fichas: toca para poner, toca de nuevo para devolver</p><div class="pr-banco" id="pr-banco"></div>' +
        '<div class="pr-fb" role="status" aria-live="polite"></div><div class="pr-acciones"><button type="button" class="btn grande" id="pr-revisar">Revisar</button></div>';
      const pinta = () => {
        $('#pr-armado').innerHTML = puestas.map(chip).join('') || `<span class="pr-hueco">Aquí se arma ${a.t === 'fichas' ? 'la palabra' : 'la frase'}</span>`;
        $('#pr-banco').innerHTML = banco.map(f => f.puesta ? `<span class="ficha hueco-banco" aria-hidden="true"><b>${esc(f.v)}</b></span>` : chip(f)).join('');
      };
      pinta();
      tarea.addEventListener('click', function toque(e) {
        if (!tarea.contains($('#pr-armado'))) { tarea.removeEventListener('click', toque); return; }
        const b = e.target.closest('.pr-ficha'); if (!b || lista) return;
        const f = banco.find(x => x.k === +b.dataset.k);
        if (f.puesta) { f.puesta = false; puestas = puestas.filter(x => x !== f); } else { f.puesta = true; puestas.push(f); }
        $('.pr-fb', tarea).innerHTML = ''; pinta();
      });
      $('#pr-revisar').addEventListener('click', () => {
        const bien = puestas.length === sol.length && puestas.every((f, k) => f.v === sol[k].v && f.t === sol[k].t);
        const fb = $('.pr-fb', tarea);
        if (bien || ++intentos >= 2) {
          lista = true;
          if (bien) { vibra(); if (!E.armadas.includes(t.u.id + ':' + a.mz)) { E.armadas.push(t.u.id + ':' + a.mz); guarda(); } }
          reacciona(bien);
          fb.innerHTML = `<p class="pr-res ${bien ? 'ok' : 'casi'}">${bien ? '¡Kümey!' : 'Se arma así:'} <b class="mz" lang="arn">${esc(a.mz)}</b> = ${esc(a.es)}</p>` +
            (a.t === 'fichas' ? `<p class="pr-partes">${sol.map(f => `${esc(f.v)} (${f.t === 'pers' ? PRON[f.p] : ETQ[f.t]})`).join(' + ')}</p>` : '');
          $('.pr-acciones', tarea).outerHTML = sig();
          alSig();
        } else { reacciona(false); fb.innerHTML = '<p class="pr-res casi">Welulay. Revisa el orden y las fichas, y prueba otra vez.</p>'; }
      });
    },
    /* Decir en voz alta, grabarse y comparar. Nadie califica la pronunciación */
    di(t) {
      const i = t.i, u = unidadDe(i);
      tarea.innerHTML = cab('Dilo en voz alta', esc(i.es), u) + `<p class="pr-frase mz" lang="arn">${esc(i.mz)}</p>` +
        (i.mz.includes('___') ? '<p class="pr-nota">Completa el espacio con tu nombre, tu edad o tu lugar.</p>' : '') +
        `<div class="pr-voces"><div><p class="pr-rotulo">Voz modelo</p>${sonido(i.id)}</div><div><p class="pr-rotulo">Tu voz</p><div id="pr-mivoz"><button type="button" class="btn sec" id="pr-grabar">● Grabarme</button></div></div></div>` +
        '<p class="pr-nota">Nadie califica cómo suenas: escucha, compara y repite si quieres. La grabación no sale de este celular y se borra al seguir.</p>' +
        '<div class="pr-fb" role="status" aria-live="polite"></div>' + sig('Listo');
      grabadora(); alSig();
    },
    /* Modo sin sonido: escribir en vez de decir */
    escribe(t) {
      const i = t.i, u = unidadDe(i);
      tarea.innerHTML = cab('Escribe en mapuzugun', `«${esc(i.es)}»`, u) +
        '<form id="pr-form" class="pr-escribe"><label for="pr-texto" class="solo-lector">Tu respuesta en mapuzugun</label><input id="pr-texto" autocomplete="off" autocapitalize="off" spellcheck="false" lang="arn">' +
        '<div class="pr-fb" role="status" aria-live="polite"></div><div class="pr-acciones"><button class="btn grande" id="pr-revisar">Revisar</button></div></form>';
      let intentos = 0;
      $('#pr-form').addEventListener('submit', e => {
        e.preventDefault();
        const bien = norm($('#pr-texto').value) === norm(i.mz);
        if (bien || ++intentos >= 2) {
          if (bien) vibra();
          reacciona(bien);
          $('.pr-fb', tarea).innerHTML = `<p class="pr-res ${bien ? 'ok' : 'casi'}">${bien ? '¡Kümey!' : 'Se escribe así:'} <b class="mz" lang="arn">${esc(i.mz)}</b></p>`;
          $('#pr-texto').readOnly = true;
          $('.pr-acciones', tarea).outerHTML = sig(); alSig();
        } else { reacciona(false); $('.pr-fb', tarea).innerHTML = '<p class="pr-res casi">Welulay. Mira las letras ü y ñ, y prueba otra vez.</p>'; }
      });
      $('#pr-texto').focus({ preventScroll: true });
    },
    /* Diálogo con roles: eliges quién eres y dices tus líneas */
    dialogo(t) {
      const d = t.u.dialogo;
      tarea.innerHTML = cab('Diálogo con roles', esc(d.titulo), t.u) + '<p>Elige tu rol. La otra voz la lee el celular en pantalla; tus líneas las dices tú, en voz alta.</p>' +
        '<div class="pr-dos"><button type="button" class="btn" data-rol="A">Soy A (empiezo)</button><button type="button" class="btn sec" data-rol="B">Soy B (respondo)</button></div>';
      $$('[data-rol]', tarea).forEach(b => b.addEventListener('click', () => {
        const yo = b.dataset.rol; let k = 0;
        tarea.innerHTML = cab('Diálogo con roles', esc(d.titulo), null) + '<div class="pr-chat" id="pr-chat"></div><div class="pr-fb" role="status" aria-live="polite"></div><div class="pr-acciones" id="pr-turno"></div>';
        const paso = () => {
          const chat = $('#pr-chat'), turno = $('#pr-turno');
          if (k >= d.lineas.length) { turno.outerHTML = sig(); alSig(); return; }
          const l = d.lineas[k];
          if (l.rol === yo) {
            chat.insertAdjacentHTML('beforeend', `<div class="pr-burbuja yo espera"><small>Te toca (${l.rol}): di «${esc(l.es)}»</small></div>`);
            turno.innerHTML = '<button type="button" class="btn grande" id="pr-linea">Ya la dije: ver mi línea</button>';
            $('#pr-linea').addEventListener('click', () => {
              const bu = $('.pr-burbuja.espera', chat); bu.classList.remove('espera');
              bu.innerHTML = `<b class="mz" lang="arn">${esc(l.mz)}</b><small>${esc(l.es)}</small>`;
              k++; paso();
            });
            $('#pr-linea').focus({ preventScroll: true });
          } else {
            chat.insertAdjacentHTML('beforeend', `<div class="pr-burbuja"><b class="mz" lang="arn">${esc(l.mz)}</b><small>${esc(l.es)}</small>${AUDIOS[l.id] && !E.mudo ? `<audio controls preload="none" src="${esc(AUDIOS[l.id])}"></audio>` : ''}</div>`);
            k++; paso();
          }
          chat.lastElementChild.scrollIntoView({ block: 'nearest' });
        };
        paso();
      }));
    },
    /* Dupla: con otra persona, sin pantalla de por medio */
    dupla(t) {
      tarea.innerHTML = cab('En dupla', 'Busca a alguien y practiquen dos minutos', t.u) + `<p class="pr-consigna">${esc(t.u.dupla)}</p>` +
        (t.ej.length ? `<ul class="pr-lista">${t.ej.map(i => `<li><b class="mz" lang="arn">${esc(i.mz)}</b> <span class="es">${esc(i.es)}</span></li>`).join('')}</ul>` : '') +
        '<p class="pr-nota">Si hoy no tienes con quién, haz las dos voces en voz alta. También vale.</p>' + sig('Hecho');
      alSig();
    }
  };

  /* Elegir entre tres: respuesta inmediata */
  function elige(i, alResponder, explica) {
    $$('.pr-op', tarea).forEach(b => b.addEventListener('click', () => {
      if (tarea.dataset.listo) return;
      tarea.dataset.listo = '1';
      const bien = b.dataset.id === i.id;
      $$('.pr-op', tarea).forEach(x => { x.disabled = true; if (x.dataset.id === i.id) x.classList.add('ok'); });
      if (!bien) b.classList.add('mal'); else vibra();
      alResponder(bien); reacciona(bien);
      $('.pr-fb', tarea).innerHTML = `<p class="pr-res ${bien ? 'ok' : 'casi'}">${bien ? '¡Kümey!' : 'Welulay.'} ${explica}</p>` + sig();
      alSig();
    }));
    const a = $('audio[data-auto]', tarea); if (a) a.play().catch(() => {});
  }

  /* Grabarse con MediaRecorder: la grabación vive solo en la memoria de esta pantalla */
  let flujo = null, urlVoz = null;
  const sueltaVoz = () => { if (flujo) { flujo.getTracks().forEach(x => x.stop()); flujo = null; } if (urlVoz) { URL.revokeObjectURL(urlVoz); urlVoz = null; } };
  function grabadora() {
    const caja = $('#pr-mivoz'), fb = $('.pr-fb', tarea);
    if (!navigator.mediaDevices || !window.MediaRecorder) { caja.innerHTML = '<p class="pr-nota">Este navegador no permite grabar. Dila en voz alta igual.</p>'; return; }
    let rec = null, corte = null;
    const boton = () => { caja.insertAdjacentHTML('afterbegin', '<button type="button" class="btn sec" id="pr-grabar">● Grabarme</button>'); $('#pr-grabar').addEventListener('click', empieza); };
    const empieza = async () => {
      try { flujo = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { fb.innerHTML = '<p class="pr-nota">No se pudo usar el micrófono. Dila en voz alta igual; no pasa nada.</p>'; return; }
      const trozos = []; rec = new MediaRecorder(flujo);
      rec.ondataavailable = e => { if (e.data.size) trozos.push(e.data); };
      rec.onstop = () => {
        clearTimeout(corte); sueltaVoz();
        urlVoz = URL.createObjectURL(new Blob(trozos, { type: rec.mimeType || 'audio/webm' }));
        caja.innerHTML = `<audio controls src="${urlVoz}"></audio>`; boton();
        $('#pr-grabar').textContent = '● Grabar otra vez';
      };
      rec.start();
      caja.innerHTML = '<button type="button" class="btn rojo" id="pr-parar">■ Parar</button><span class="pr-grabando">Grabando…</span>';
      $('#pr-parar').addEventListener('click', () => rec.state !== 'inactive' && rec.stop());
      corte = setTimeout(() => rec.state !== 'inactive' && rec.stop(), 12000);
    };
    $('#pr-grabar').addEventListener('click', empieza);
  }

  function muestra() {
    sueltaVoz();
    const t = S.seq[S.k];
    delete tarea.dataset.listo;
    $('#pr-barra-llena').style.width = Math.round(S.k / S.seq.length * 100) + '%';
    $('#pr-cuenta').textContent = `Tarea ${S.k + 1} de ${S.seq.length}`;
    tarea.classList.remove('entra'); void tarea.offsetWidth; tarea.classList.add('entra');
    PINTA[t.t](t);
    const h = $('.pr-pide', tarea); if (h && !document.activeElement.closest('#pr-tarea')) h.focus({ preventScroll: true });
    $('#pr-sesion').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  function avanza() { S.k++; if (S.k >= S.seq.length) termina(); else muestra(); }

  function empieza() {
    const p = plan();
    S = { p, seq: arma(p), k: 0, repetidos: [] };
    if (!S.seq.length) return;
    document.body.classList.add('en-sesion');
    $('#pr-sesion').hidden = false;
    muestra();
  }
  function sale() {
    sueltaVoz(); S = null;
    document.body.classList.remove('en-sesion');
    $('#pr-sesion').hidden = true;
    inicio();
    scrollTo({ top: 0, behavior: 'instant' });
  }
  function termina() {
    sueltaVoz();
    const { u, nuevos, repaso } = S.p, n = S.seq.length;
    E.sesiones++; guarda();
    const corridas = window.Telar ? Telar.agrega({ t: 'sesion', n, u: u.id }) : 0;
    $('#pr-barra-llena').style.width = '100%';
    $('#pr-cuenta').textContent = 'Sesión terminada';
    const ofrece = u.mision && !E.mision;
    tarea.innerHTML = '<p class="pr-tipo">Sesión terminada</p><h2 class="pr-pide" tabindex="-1">¡Kümey! Tejiste una corrida nueva</h2>' +
      `<p>${n} tareas${nuevos.length ? ` · ${nuevos.length} ${nuevos.length === 1 ? 'elemento nuevo' : 'elementos nuevos'}` : ''}${repaso.length ? ` · ${repaso.length} de repaso` : ''}.</p>` +
      '<div class="telar-mini" id="pr-telar-fin"></div>' + `<p class="es">Llevas ${corridas} ${corridas === 1 ? 'corrida tejida' : 'corridas tejidas'}. Lo tejido no se pierde: vuelve cuando puedas.</p>` +
      (ofrece ? `<div class="pr-mision"><p class="pr-tipo">Misión fuera de la pantalla</p><p class="pr-consigna">${esc(u.mision)}</p>` +
        '<div class="pr-dos"><button type="button" class="btn sec" id="pr-m-no">Hoy no</button><button type="button" class="btn" id="pr-m-si">Me la llevo</button></div></div>' : '') +
      '<div class="pr-acciones"><button type="button" class="btn grande" id="pr-fin">Volver a Práctica</button></div>';
    if (window.Telar) Telar.pinta($('#pr-telar-fin'), { ultimas: 4, minimo: 4 });
    if (ofrece) {
      $('#pr-m-si').addEventListener('click', () => { E.mision = { u: u.id, t: u.mision, f: HOY }; guarda(); $('.pr-mision', tarea).innerHTML = '<p class="pr-res ok">Misión guardada. La próxima vez que entres te pregunto cómo te fue.</p>'; });
      $('#pr-m-no').addEventListener('click', () => $('.pr-mision', tarea).remove());
    }
    $('#pr-fin').addEventListener('click', sale);
    vibra();
    $('.pr-pide', tarea).focus({ preventScroll: true });
  }

  /* ---------- Portada de Práctica ---------- */
  function telar() {
    if (!window.Telar || !$('#telar-completo')) return;
    const n = Telar.pinta($('#telar-completo'), { ultimas: 0, minimo: 5 });
    $('#telar-texto').textContent = n ? (n === 1 ? 'Llevas 1 corrida tejida.' : `Llevas ${n} corridas tejidas.`) + ' La primera está abajo y el tejido sube.'
      : 'La urdimbre está lista. Tu primera corrida aparece al terminar tu primera sesión.';
    $('#telar-descarga').hidden = !n;
  }
  function inicio() {
    E = leeE();
    const p = plan(), n = arma(p).length, min = Math.max(5, Math.min(7, Math.round(n * 22 / 60)));
    const partes = [];
    if (p.nuevos.length) partes.push(`${p.nuevos.length} ${p.nuevos.length === 1 ? 'elemento nuevo' : 'elementos nuevos'}`);
    if (p.repaso.length) partes.push(`${p.repaso.length} de repaso`);
    $('#pr-resumen').innerHTML = (p.libre ? 'Hoy no hay repasos pendientes: puedes hacer un repaso libre. ' : '') + `<b>${partes.join(' y ')}</b> · ${n} tareas · unos ${min} minutos.`;
    $('#pr-unidad').innerHTML = `${p.nuevos.length ? 'Tema de hoy' : 'Repaso de'}: <b>${esc(p.u.titulo)}</b>. Está explicado en <a href="${p.u.href}">${esc(p.u.donde)}</a>.`;
    $('#pr-empezar').disabled = !n;
    $('#pr-empezar').innerHTML = (E.sesiones ? 'Sesión de hoy' : 'Mi primera sesión') + `<small>Unos ${min} minutos: oír, recordar, armar y decir</small>`;
    $('#pr-mudo').checked = !!E.mudo; $('#pr-vibra').checked = E.vibra !== false;
    $('#pr-fuera').innerHTML = FUERA.length ? `${FUERA.length} formas de las guías todavía no están validadas en el banco de datos y quedan fuera de la práctica. <a href="guion.html">Ver cuáles</a>.` : '';
    const m = $('#pr-mision');
    if (E.mision) {
      m.hidden = false;
      m.innerHTML = `<p class="pr-tipo">Tu misión fuera de la pantalla</p><p class="pr-consigna">${esc(E.mision.t)}</p>` +
        '<div class="pr-dos"><button type="button" class="btn sec" id="pr-mi-no">Todavía no</button><button type="button" class="btn" id="pr-mi-si">Sí, la hice</button></div>' +
        '<p><button type="button" class="btn enlace" id="pr-mi-deja">Dejar esta misión</button></p>';
      $('#pr-mi-si').addEventListener('click', () => { E.mision = null; guarda(); if (window.Telar) Telar.agrega({ t: 'mision' }); vibra(); m.innerHTML = '<p class="pr-res ok">¡Kümey! Usar el mapuzugun fuera de la pantalla también teje: sumaste una corrida a tu telar.</p>'; telar(); });
      $('#pr-mi-no').addEventListener('click', () => { m.innerHTML = '<p class="pr-nota">Sin apuro. La misión te espera.</p>'; });
      $('#pr-mi-deja').addEventListener('click', () => { E.mision = null; guarda(); m.hidden = true; });
    } else m.hidden = true;
    telar();
  }

  carga().then(() => {
    if ($('#guion')) return guion();
    $('#pr-empezar').addEventListener('click', empieza);
    $('#pr-salir').addEventListener('click', sale);
    $('#pr-mudo').addEventListener('change', e => { E.mudo = e.target.checked; guarda(); inicio(); });
    $('#pr-vibra').addEventListener('change', e => { E.vibra = e.target.checked; guarda(); if (E.vibra) vibra(); });
    $('#telar-descarga').addEventListener('click', () => Telar.descarga('mi-telar-mapuzugun.png').catch(() => { $('#telar-texto').textContent = 'No se pudo crear la imagen en este navegador.'; }));
    inicio();
  }).catch(() => {
    const d = $('#pr-resumen') || $('#guion-resumen');
    if (d) d.textContent = 'No se pudo cargar el banco de datos. Revisa tu conexión y vuelve a intentarlo: sin esa revisión no se arma ninguna sesión.';
    if ($('#pr-empezar')) $('#pr-empezar').disabled = true;
    if (window.Telar && $('#telar-completo')) Telar.pinta($('#telar-completo'), { ultimas: 0, minimo: 5 });
  });
})();
