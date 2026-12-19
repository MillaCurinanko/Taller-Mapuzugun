/* Kimeltun mapuzugun · Fichas de sufijos
   Se arma una palabra con fichas: raíz + estado + negación + persona.
   Las fichas se pueden arrastrar (dedo o ratón) y también tocar: un toque las lleva al
   primer lugar libre, y otro toque las devuelve. Funciona con teclado.
   Todas las palabras están escritas en las guías 1, 2 y 4: aquí no se arma nada por regla. */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  if (!$('#fs')) return;

  const PID = ['inche', 'eymi', 'fey'], FIG = ['●', '■', '▲'], PRON = ['iñche', 'eymi', 'fey'];
  /* Cada palabra: fichas separadas por «|». Sin marca = raíz; :e estado; :n negación; :0 :1 :2 persona */
  const SERIES = [
    { nombre: 'Formas de estar', guia: 'Guía 1, sección IV', palabras: [
      ['kümelka|le:e|n:0', 'estoy bien'], ['txemo|le:e|n:0', 'estoy bien de salud'], ['ürkü|le:e|n:0', 'tengo cansancio'],
      ['mañum|küle:e|n:0', 'estoy con gratitud'], ['chum|le:e|ymi:1', '¿cómo estás?'], ['chum|le:e|y:2', '¿cómo está?'],
      ['kümelka|le:e|y:2', 'está bien'], ['kümelka|le:e|ymi:1', 'estás bien'] ] },
    { nombre: 'Iñche, eymi, fey', guia: 'Guía 2, sección IV', palabras: [
      ['zugu|n:0', 'hablé'], ['zugu|ymi:1', 'hablaste'], ['zugu|y:2', 'habló'], ['azüm|ün:0', 'entendí'], ['azüm|imi:1', 'entendiste'],
      ['küzaw|i:2', 'trabajó'], ['küpa|n:0', 'vine'], ['amu|y:2', 'fue'], ['müle|ymi:1', 'estás'], ['pige|n:0', 'me llamo'],
      ['pige|y:2', 'se llama'], ['nie|ymi:1', 'tienes'] ] },
    { nombre: 'Negación -la-', guia: 'Guía 1, sección IV, y Guía 4, sección V', palabras: [
      ['kümelka|le:e|la:n|n:0', 'no estoy bien'], ['nie|la:n|n:0', 'no tengo'], ['nie|la:n|y:2', 'no tiene'], ['pige|la:n|n:0', 'no me llamo'],
      ['küzaw|la:n|n:0', 'no trabajé'], ['txemo|le:e|la:n|n:0', 'no estoy bien de salud'], ['ürkü|le:e|la:n|n:0', 'no tengo cansancio'],
      ['kümelka|le:e|la:n|y:2', 'no está bien'] ] }
  ];
  const ETQ = { raiz: 'raíz', est: 'estado', neg: 'negación' };
  const ficha = txt => {
    const [v, m] = txt.split(':');
    if (m === undefined) return { v, t: 'raiz' };
    if (m === 'e') return { v, t: 'est' };
    if (m === 'n') return { v, t: 'neg' };
    return { v, t: 'pers', p: +m };
  };
  const igual = (a, b) => a && b && a.v === b.v && a.t === b.t && a.p === b.p;
  const baraja = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  let serie = 0, orden = [], pos = 0, meta = [], casillas = [], banco = [], resuelta = false;

  function nueva() {
    const [txt, es] = SERIES[serie].palabras[orden[pos]];
    meta = txt.split('|').map(ficha);
    casillas = meta.map(() => null);
    resuelta = false;
    /* Fichas que distraen: las otras personas, el otro estado y la negación */
    const consonante = /[^aeiouü]$/.test(meta[0].v) && meta.length === 2;
    const extra = [];
    const pers = meta.find(f => f.t === 'pers');
    (consonante ? ['ün', 'imi', 'i'] : ['n', 'ymi', 'y']).forEach((v, k) => { if (k !== pers.p) extra.push({ v, t: 'pers', p: k }); });
    if (meta.some(f => f.t === 'est')) extra.push({ v: meta.find(f => f.t === 'est').v === 'le' ? 'küle' : 'le', t: 'est' });
    else if (meta.length === 2) extra.push({ v: consonante ? ['n', 'ymi', 'y'][pers.p] : ['ün', 'imi', 'i'][pers.p], t: 'pers', p: pers.p });
    if (!meta.some(f => f.t === 'neg')) extra.push({ v: 'la', t: 'neg' });
    banco = baraja([...meta, ...extra]).map((f, i) => Object.assign({ id: i, en: -1 }, f));
    $('#fs-pide').innerHTML = `Arma: <span class="fs-es">«${es}»</span>`;
    $('#fs-guia').textContent = SERIES[serie].guia;
    $('#fs-cuenta').textContent = `Palabra ${pos + 1} de ${orden.length} · ${SERIES[serie].nombre}`;
    $('#fs-fb').innerHTML = ''; $('#fs-fb').className = 'fs-fb';
    $('#fs-revisar').textContent = 'Revisar';
    pinta();
  }

  const fichaHTML = (f, extra) => {
    const cls = f.t === 'pers' ? `ficha pers p-${PID[f.p]}` : 'ficha ' + f.t;
    const etq = f.t === 'pers' ? `<span class="fig" aria-hidden="true">${FIG[f.p]}</span>${PRON[f.p]}` : ETQ[f.t];
    return `<button type="button" class="${cls} ficha-b" data-id="${f.id}"><b>${f.t === 'raiz' ? f.v : '-' + f.v}</b><small>${etq}</small>${extra ? `<span class="solo-lector">${extra}</span>` : ''}</button>`;
  };

  function pinta(malas) {
    $('#fs-casillas').innerHTML = casillas.map((f, k) =>
      `<div class="fs-casilla${f ? ' llena' : ''}${malas && malas.includes(k) ? ' mal' : ''}${resuelta ? ' ok' : ''}" data-k="${k}" role="listitem">` +
      (f ? fichaHTML(f, `, en el lugar ${k + 1}. Tocar para devolver`) : `<span class="fs-hueco" aria-label="Lugar ${k + 1}, vacío">${k + 1}</span>`) + '</div>').join('');
    $('#fs-banco').innerHTML = banco.map(f => f.en < 0 ? fichaHTML(f) : `<span class="ficha hueco-banco" aria-hidden="true"><b>${f.v}</b><small>&nbsp;</small></span>`).join('');
  }

  const porId = id => banco.find(f => f.id === +id);
  function pon(f, k) {                         // pone la ficha f en la casilla k (o la devuelve si k < 0)
    if (resuelta) return;
    const origen = f.en;
    if (origen >= 0) casillas[origen] = null;
    if (k >= 0) {
      /* Si el lugar estaba ocupado, la otra ficha pasa al lugar de origen o vuelve al banco */
      const antes = casillas[k];
      if (antes && antes !== f) { antes.en = origen; if (origen >= 0) casillas[origen] = antes; }
      casillas[k] = f;
    }
    f.en = k;
    $('#fs-fb').innerHTML = ''; $('#fs-fb').className = 'fs-fb';
    pinta();
  }
  function toque(f) {
    if (f.en >= 0) return pon(f, -1);
    const libre = casillas.indexOf(null);
    if (libre >= 0) pon(f, libre);
  }

  /* ---------- Arrastre con dedo o ratón (Pointer Events) ---------- */
  let arr = null, saltaClic = false;
  const zona = $('#fs');
  zona.addEventListener('pointerdown', e => {
    const b = e.target.closest('.ficha-b'); if (!b || resuelta) return;
    arr = { b, f: porId(b.dataset.id), x: e.clientX, y: e.clientY, id: e.pointerId, sombra: null };
  });
  zona.addEventListener('pointermove', e => {
    if (!arr || e.pointerId !== arr.id) return;
    if (!arr.sombra) {
      if (Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 8) return;
      const r = arr.b.getBoundingClientRect();
      arr.dx = arr.x - r.left; arr.dy = arr.y - r.top;
      arr.sombra = arr.b.cloneNode(true);
      arr.sombra.classList.add('arrastrando');
      arr.sombra.style.width = r.width + 'px';
      document.body.append(arr.sombra);
      arr.b.classList.add('origen');
      try { arr.b.setPointerCapture(arr.id); } catch (err) {}
    }
    arr.sombra.style.transform = `translate(${e.clientX - arr.dx}px, ${e.clientY - arr.dy}px) rotate(-3deg)`;
    const bajo = document.elementFromPoint(e.clientX, e.clientY);
    $$('.fs-casilla').forEach(c => c.classList.toggle('sobre', !!bajo && c === bajo.closest('.fs-casilla')));
  });
  const suelta = e => {
    if (!arr || e.pointerId !== arr.id) return;
    const a = arr; arr = null;
    if (!a.sombra) return;                     // no se movió: es un toque, lo atiende «click»
    a.sombra.remove(); saltaClic = true; setTimeout(() => { saltaClic = false; }, 0);
    const bajo = e.type === 'pointerup' ? document.elementFromPoint(e.clientX, e.clientY) : null;
    const c = bajo && bajo.closest('.fs-casilla');
    if (c) pon(a.f, +c.dataset.k);
    else if (bajo && bajo.closest('#fs-banco') && a.f.en >= 0) pon(a.f, -1);
    else pinta();
  };
  zona.addEventListener('pointerup', suelta);
  zona.addEventListener('pointercancel', suelta);
  zona.addEventListener('click', e => {
    const b = e.target.closest('.ficha-b'); if (!b) return;
    if (saltaClic) { saltaClic = false; return; }
    toque(porId(b.dataset.id));
  });

  /* ---------- Revisar ---------- */
  const PISTA = {
    est: 'El estado es <b>-le-</b> tras vocal y <b>-küle-</b> tras consonante, y va después de la raíz.',
    neg: 'La negación <b>-la-</b> va justo antes de la persona.',
    pers: 'Mira quién hace la acción: ● -n, ■ -ymi, ▲ -y. Tras consonante, iñche suma ü y la y se escribe i (küzawimi): es la misma terminación. La persona va al final.',
    raiz: 'La raíz va primero.'
  };
  function revisa() {
    if (resuelta) { pos = (pos + 1) % orden.length; if (pos === 0) orden = baraja(orden); return nueva(); }
    const fb = $('#fs-fb');
    if (casillas.includes(null)) { fb.className = 'fs-fb no'; fb.innerHTML = '<p>Faltan fichas: llena todos los lugares.</p>'; return; }
    const malas = meta.map((m, k) => igual(m, casillas[k]) ? -1 : k).filter(k => k >= 0);
    if (malas.length) {
      pinta(malas);
      fb.className = 'fs-fb no';
      window.Personaje && Personaje.di('mal');
      fb.innerHTML = `<p><b>Welulay.</b> Revisa ${malas.length === 1 ? 'la ficha marcada' : 'las fichas marcadas'}. ${PISTA[meta[malas[0]].t]}</p>`;
      return;
    }
    resuelta = true; pinta();
    fb.className = 'fs-fb bien';
    window.Personaje && Personaje.di('bien');
    fb.innerHTML = `<p class="fs-palabra"><b>¡Kümey!</b> <span class="mz">${meta.map(f => f.v).join('')}</span></p>` +
      `<p>${meta.map(f => `<b class="mz">${f.v}</b> (${f.t === 'pers' ? PRON[f.p] : ETQ[f.t]})`).join(' + ')}. Dila en voz alta.</p>`;
    $('#fs-revisar').textContent = 'Siguiente palabra ›';
    $('#fs-revisar').focus();
  }
  $('#fs-revisar').addEventListener('click', revisa);
  $('#fs-limpiar').addEventListener('click', () => { if (resuelta) return; banco.forEach(f => { f.en = -1; }); casillas = casillas.map(() => null); pinta(); });
  $('#fs-otra').addEventListener('click', () => { pos = (pos + 1) % orden.length; nueva(); });

  /* ---------- Series ---------- */
  $('#fs-series').innerHTML = SERIES.map((s, k) => `<button type="button" aria-pressed="${k === 0}">${s.nombre}</button>`).join('');
  $('#fs-series').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    serie = $$('#fs-series button').indexOf(b);
    $$('#fs-series button').forEach((x, k) => x.setAttribute('aria-pressed', k === serie));
    orden = baraja(SERIES[serie].palabras.map((_, k) => k)); pos = 0; nueva();
  });
  orden = SERIES[0].palabras.map((_, k) => k); nueva();
})();
