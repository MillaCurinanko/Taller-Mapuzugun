/* Kimeltun mapuzugun · Tabla de conjugación viva
   Eliges un verbo y una persona, y la forma se arma con fichas de color: raíz + sufijos.
   Las terminaciones vienen de la pestaña Sufijos del Diccionario maestro (indicativo, negación -la-
   y futuro -a-) y de las reglas validadas por hablantes (pestaña «Reglas validadas» y gramática,
   sección 19): la 1ª plural -iñ no cambia tras a, e, o, u; la raíz en ü se conjuga como vocal. Toda forma que no esté
   escrita en una guía lleva el aviso «verificar con hablante». */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  if (!$('#cj-verbos')) return;

  const PID = ['inche', 'eymi', 'fey'];
  const FIG = ['●', '■', '▲'];
  const PRON = [['iñche', 'eymi', 'fey'], ['iñchiw', 'eymu', 'feyegu'], ['iñchiñ', 'eymün', 'feyegün']];
  const PRON_ES = [['yo', 'tú', 'él, ella'], ['nosotros dos', 'ustedes dos', 'ellos o ellas dos'], ['nosotros (más de dos)', 'ustedes (más de dos)', 'ellos o ellas (más de dos)']];
  /* Terminaciones del indicativo: [singular, dual, plural] × [1ª, 2ª, 3ª] */
  const FIN = {
    v: [['n', 'ymi', 'y'], ['yu', 'ymu', 'ygu'], ['iñ', 'ymün', 'ygün']],
    c: [['ün', 'imi', 'i'], ['iyu', 'imu', 'igu'], ['iyiñ', 'imün', 'igün']],
    /* Raíz en i (pin): el banco no trae la 1ª dual, por eso queda sin armar */
    i: [['n', 'mi', ''], [null, 'mu', 'gu'], ['yiñ', 'mün', 'gün']]
  };
  /* Verbos de las guías (Guía 2, «Los diez verbos del Kimeltun 3», y Guía 4, II) */
  const GUIAS = [
    ['zugun', 'zugu', 'vocal', 'hablar'], ['allkütun', 'allkütu', 'vocal', 'escuchar'], ['azümün', 'azüm', 'consonante', 'entender'],
    ['küpan', 'küpa', 'vocal', 'venir'], ['amun', 'amu', 'vocal', 'ir'], ['txipan', 'txipa', 'vocal', 'salir'],
    ['mülen', 'müle', 'vocal', 'estar'], ['küzawün', 'küzaw', 'consonante', 'trabajar'], ['ülkantun', 'ülkantu', 'vocal', 'cantar'],
    ['putun', 'putu', 'vocal', 'tomar, beber'], ['pigen', 'pige', 'vocal', 'llamarse (me llaman)'], ['nien', 'nie', 'vocal', 'tener']
  ].map(([mz, raiz, final, es]) => ({ mz, raiz, final, es, guia: true, val: 'Validada' }));
  /* Formas que están escritas en las guías: no llevan aviso */
  const EN_GUIA = new Set([
    ...GUIAS.flatMap(v => FIN[v.final === 'consonante' ? 'c' : 'v'][0].map(s => v.raiz + s)),
    'zuguyu', 'zuguymu', 'zuguygu', 'zuguiñ', 'zuguymün', 'zuguygün',
    'nielan', 'nielaymi', 'nielay', 'pigelan', 'pigelaymi', 'pigelay', 'küzawlan'
  ]);

  let VERBOS = [...GUIAS], verbo = GUIAS[0], p = 0, n = 0, neg = false, fut = false;
  /* Voz real (audios/frases.json): las formas grabadas por Cristian tienen botón ▶ */
  let VOZ = {};
  const claveV = t => String(t).toLowerCase().normalize('NFC').replace(/[^a-zñü ]/g, ' ').trim().replace(/\s+/g, ' ');
  const voz = new Audio();

  /* Devuelve las fichas de la forma, o null si el banco de datos no alcanza para armarla */
  function arma(v, o) {
    let tipo = v.final === 'consonante' ? 'c' : v.final === 'i' ? 'i' : 'v', base = v.raiz;
    const fichas = [{ t: 'raiz', v: v.raiz, e: 'raíz' }];
    if (o.neg) { fichas.push({ t: 'neg', v: 'la', e: 'negación' }); base += 'la'; tipo = 'v'; }
    if (o.fut) { const m = base.endsWith('a') ? 'ya' : 'a'; fichas.push({ t: 'fut', v: m, e: 'futuro' }); base += m; tipo = 'v'; }
    const suf = FIN[tipo][o.n][o.p];
    if (suf === null) return null;
    fichas.push({ t: 'pers', v: suf, e: PRON[o.n][o.p], p: o.p, n: o.n });
    return { fichas, palabra: base + suf };
  }

  const fichaHTML = (f, k) => {
    const cls = f.t === 'pers' ? `ficha pers p-${PID[f.p]}` : 'ficha ' + f.t;
    const fig = f.t === 'pers' ? `<span class="fig" aria-hidden="true">${FIG[f.p].repeat(f.n + 1)}</span>` : '';
    return (k ? '<span class="mas" aria-hidden="true">+</span>' : '') +
      `<span class="${cls}" style="animation-delay:${k * 90}ms"><b>${f.v || 'Ø'}</b><small>${fig}${f.e}</small></span>`;
  };

  function regla(v) {
    const r = [];
    if (!neg && !fut) {
      if (v.final === 'consonante') r.push(`La raíz <b class="mz">${v.raiz}-</b> termina en consonante: iñche suma ü para unir (-ün) y la y se escribe i (-imi, -i). Es la misma terminación.`);
      else if (v.final === 'ü') r.push(`El lema en -ün engaña: la raíz es <b class="mz">${v.raiz}-</b>, termina en ü y lleva las terminaciones de vocal: -n, -ymi, -y.`);
      else if (v.final === 'i') r.push(`La raíz <b class="mz">${v.raiz}-</b> termina en i: eymi lleva -mi y fey queda sin terminación (Ø).`);
      else r.push(`La raíz <b class="mz">${v.raiz}-</b> termina en vocal: las terminaciones son -n, -ymi, -y.`);
    }
    if (neg) r.push('La negación <b class="mz">-la-</b> va entre la raíz y la persona. Después de -la- la palabra sigue en vocal.');
    if (fut) r.push(`El futuro <b class="mz">-a-</b> va antes de la persona${neg ? '; después de -la- se escribe <b class="mz">-ya-</b>' : ''}.`);
    if (n) r.push('Dual y plural son para más adelante: en estas cuatro unidades practicamos el singular.');
    return r.map(x => `<p>${x}</p>`).join('');
  }

  function pinta() {
    const v = verbo, f = arma(v, { p, n, neg, fut });
    $('#cj-elegido').innerHTML = `<b class="mz">${v.mz}</b> <span class="es">${v.es}</span>` +
      (v.val === 'Respaldada' ? ' <span class="sello resp">Respaldada</span>' : '');
    $$('#cj-personas button').forEach((b, k) => {
      b.setAttribute('aria-pressed', k === p);
      b.innerHTML = `<span class="fig" aria-hidden="true">${FIG[k].repeat(n + 1)}</span><b>${PRON[n][k]}</b><small>${PRON_ES[n][k]}</small>`;
    });
    $$('#cj-numero button').forEach((b, k) => b.setAttribute('aria-pressed', k === n));
    const esc = $('#cj-escena');
    if (!f) {
      esc.innerHTML = `<p class="aviso-resp">El banco de datos no trae la terminación de <b>${PRON[n][p]}</b> para raíces en i. No la armamos: pregúntale a tu kimelfe o a un hablante.</p>`;
    } else {
      const enGuia = !fut && EN_GUIA.has(f.palabra);
      const marcas = [neg && 'negación', fut && 'futuro'].filter(Boolean).join(' y ');
      esc.innerHTML =
        `<div class="fichas-fila" aria-hidden="true">${f.fichas.map(fichaHTML).join('')}</div>` +
        `<p class="cj-palabra" lang="arn"><span class="mz">${f.palabra}</span>${VOZ[claveV(f.palabra)] ? `<button type="button" class="oir" data-src="${VOZ[claveV(f.palabra)]}" aria-label="Escuchar: ${f.palabra}" title="Escuchar (voz de Cristian)"></button>` : ''}</p>` +
        `<p class="cj-es"><span class="chip p-${PID[p]}"><span class="fig">${FIG[p].repeat(n + 1)}</span> ${PRON[n][p]}</span> ${PRON_ES[n][p]} · «${v.es}»${marcas ? ' · ' + marcas : ''}</p>` +
        (enGuia ? '<p class="sello-linea"><span class="sello val">Forma del taller</span></p>'
          : '<p class="aviso-resp"><b>Verificar con hablante.</b> Esta forma se armó por regla (raíz + sufijos); falta confirmarla con hablantes.</p>') +
        (v.ver ? `<p class="aviso-resp"><b>Raíz por verificar:</b> ${v.ver}</p>` : '') +
        (v.val === 'Respaldada' ? '<p class="aviso-resp"><b>Verbo respaldado:</b> aparece en dos fuentes escritas y falta confirmarlo con hablantes.</p>' : '') +
        `<div class="cj-regla">${regla(v)}</div>`;
    }
    /* Las tres personas del número elegido: se puede tocar una fila para elegirla */
    $('#cj-tabla').innerHTML = [0, 1, 2].map(k => {
      const g = arma(v, { p: k, n, neg, fut });
      return `<button type="button" class="cj-fila p-${PID[k]}" data-p="${k}" aria-pressed="${k === p}">` +
        `<span class="chip"><span class="fig" aria-hidden="true">${FIG[k].repeat(n + 1)}</span> ${PRON[n][k]}</span>` +
        `<span class="forma">${g ? g.fichas.map(x => x.t === 'raiz' ? `<span class="raiz">${x.v}</span>` : x.t === 'pers' ? `<span class="suf">${x.v}</span>` : `<span class="${x.t === 'neg' ? 'neg-m' : 'fut-m'}">${x.v}</span>`).join('') : '—'}</span></button>`;
    }).join('');
  }

  function listaVerbos() {
    const q = plano($('#cj-busca').value);
    const lista = VERBOS.filter(v => !q || plano(v.mz).includes(q) || plano(v.es).includes(q));
    $('#cj-cuenta').textContent = `${lista.length} de ${VERBOS.length} verbos`;
    $('#cj-verbos').innerHTML = lista.slice(0, 80).map(v =>
      `<button type="button" data-v="${v.mz}" aria-pressed="${v === verbo}"${v.guia ? ' class="de-guia"' : ''}>${v.mz}<small>${v.es.split(/[;/(]/)[0].trim()}</small></button>`).join('') ||
      '<span class="es">No hay verbos con esa búsqueda en el banco de datos.</span>';
  }
  const plano = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

  $('#cj-busca').addEventListener('input', listaVerbos);
  $('#cj-verbos').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    verbo = VERBOS.find(v => v.mz === b.dataset.v) || verbo; listaVerbos(); pinta();
  });
  $('#cj-personas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; p = $$('#cj-personas button').indexOf(b); pinta(); });
  $('#cj-numero').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; n = $$('#cj-numero button').indexOf(b); pinta(); });
  $('#cj-tabla').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; p = +b.dataset.p; pinta(); });
  $('#cj-neg').addEventListener('change', e => { neg = e.target.checked; pinta(); });
  $('#cj-fut').addEventListener('change', e => { fut = e.target.checked; pinta(); });

  $('#cj-escena').addEventListener('click', e => {
    const b = e.target.closest('.oir'); if (!b) return;
    voz.src = b.dataset.src; voz.currentTime = 0; b.classList.add('suena');
    voz.onended = voz.onerror = () => b.classList.remove('suena');
    voz.play().catch(() => b.classList.remove('suena'));
  });
  fetch('audios/frases.json').then(r => r.ok ? r.json() : null).then(d => {
    if (!d || !Array.isArray(d.frases)) return;
    d.frases.filter(f => !f.voz).forEach(f => { const k = claveV(f.mz); if (!k.includes(' ')) VOZ[k] = VOZ[k] || 'audios/' + f.archivo; });
    pinta();
  }).catch(() => {});
  listaVerbos(); pinta();
  fetch('datos/verbos.json').then(r => r.json()).then(datos => {
    const vistos = new Set(GUIAS.map(v => v.mz));
    /* Solo verbos de un lema, con raíz registrada y coherente con el lema */
    const extra = datos.filter(v => /^[a-zñü]+$/.test(v.mz) && v.raiz && !vistos.has(v.mz) && ['vocal', 'consonante', 'i', 'ü'].includes(v.final) &&
      (v.final === 'consonante' ? v.mz === v.raiz + 'ün' : v.mz === v.raiz + 'n'))
      .map(v => ({ mz: v.mz, raiz: v.raiz, final: v.final, es: v.es, val: v.validacion, ver: v.verificar }));
    /* pigen y nien también están en el banco: se respeta su validación */
    GUIAS.forEach(g => { const d = datos.find(v => v.mz === g.mz); if (d) g.val = d.validacion; });
    VERBOS = [...GUIAS, ...extra];
    const pedido = new URLSearchParams(location.search).get('v');
    if (pedido) verbo = VERBOS.find(v => v.mz === pedido) || verbo;
    listaVerbos(); pinta();
  }).catch(() => { $('#cj-cuenta').textContent = 'Sin conexión al banco de datos: solo están los verbos del taller.'; });
})();
