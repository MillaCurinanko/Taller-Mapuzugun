/* Kimeltun mapuzugun · Estudio: buscador global sobre datos/*.json
   Busca en vocabulario, verbos, sufijos y expresiones. No inventa nada: solo muestra lo que
   está en el banco de datos, con su validación a la vista. */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const caja = $('#bq'); if (!caja) return;
  const salida = $('#bq-res'), estado = $('#bq-estado'), filtros = $('#bq-filtros'), soloVal = $('#bq-validadas');

  const TIPOS = { voc: 'Vocabulario', verbo: 'Verbo', suf: 'Sufijo', exp: 'Expresión' };
  /* El sitio escribe iñche; el banco de datos todavía trae «inche» en algunos ejemplos */
  const azum = s => String(s ?? '').replace(/(^|[^a-zñüA-ZÑÜ])([Ii])nch(?=e|iñ|iw)/g, '$1$2ñch');
  const esc = s => azum(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* Para comparar: sin mayúsculas, sin tildes, y sin distinguir ü / u ni ñ / n */
  const plano = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

  let TODO = [], tipo = 'todo', limite = 30;

  function prepara(v, t) {
    const e = { t, id: v.id, val: v.validacion, ver: v.verificar, d: v };
    if (t === 'suf') { e.mz = v.morfema; e.es = v.funcion || v.es; e.resto = [v.variantes, v.ejemplo, v.es, v.segmentado, v.nota, v.tipo].join(' '); }
    else if (t === 'verbo') { e.mz = v.mz; e.es = v.es; e.resto = [v.campo, v.raiz, ...(v.formas || []).flatMap(f => [f.mz, f.es, f.ejemplo])].join(' '); }
    else if (t === 'voc') { e.mz = v.mz; e.es = v.es; e.resto = [v.tipo, v.contexto, v.ejemplo, v.ejemplo_es].join(' '); }
    else { e.mz = v.mz; e.es = v.es; e.resto = [v.situacion, v.registro, v.ejemplo, v.ejemplo_es].join(' '); }
    e.pm = plano(azum(e.mz)); e.pe = plano(e.es); e.pr = plano(azum(e.resto));
    return e;
  }

  function puntos(e, q) {
    const pal = (texto, exacta) => texto.split(' ').some(w => exacta ? w === q : w.startsWith(q));
    if (e.pm === q) return 100;
    if (pal(e.pm, true)) return 90;
    if (e.pm.startsWith(q)) return 80;
    if (pal(e.pm, false)) return 70;
    if (e.pe === q) return 66;
    if (pal(e.pe, true)) return 60;
    if (e.pm.includes(q)) return 50;
    if (pal(e.pe, false)) return 45;
    if (e.pe.includes(q)) return 30;
    if (e.pr.includes(q)) return 10;
    return 0;
  }

  const sello = e => e.val === 'Respaldada'
    ? '<span class="sello resp">Respaldada</span>'
    : '<span class="sello val">Validada</span>';
  const avisos = e =>
    (e.val === 'Respaldada' ? '<p class="aviso-resp"><b>Respaldada:</b> aparece en dos fuentes escritas y falta confirmarla con hablantes. Verifícala antes de usarla.</p>' : '') +
    (e.ver ? `<p class="aviso-resp"><b>Por verificar con hablante:</b> ${esc(azum(e.ver))}</p>` : '');
  const ejemplo = (mz, es) => mz ? `<p class="res-ej"><span class="mz">${esc(azum(mz))}</span>${es ? ` <span class="es">${esc(es)}</span>` : ''}</p>` : '';

  function tarjeta(e) {
    const v = e.d;
    let cuerpo = '';
    if (e.t === 'voc') {
      cuerpo = `<h3 class="mz">${esc(azum(v.mz))}</h3><p class="res-es">${esc(v.es)}</p>` +
        `<p class="res-meta">${esc([v.tipo, v.contexto].filter(Boolean).join(' · '))}</p>` + ejemplo(v.ejemplo, v.ejemplo_es);
    } else if (e.t === 'verbo') {
      const unLema = /^[a-zñü]+$/.test(v.mz) && v.raiz;
      const fin = v.final === 'consonante' ? 'raíz en consonante' : v.final === 'i' ? 'raíz en i' : 'raíz en vocal';
      cuerpo = `<h3 class="mz">${esc(azum(v.mz))}</h3><p class="res-es">${esc(v.es)}</p>` +
        `<p class="res-meta">${v.raiz ? `Raíz <b class="mz">${esc(v.raiz)}-</b> · ${fin}` : ''}${v.campo ? ' · ' + esc(v.campo) : ''}${v.transitividad ? ' · ' + esc(v.transitividad) : ''}</p>` +
        ((v.formas || []).length ? '<ul class="res-formas">' + v.formas.map(f =>
          `<li><span class="mz">${esc(azum(f.mz))}</span> <span class="es">${esc(f.es)}</span>${f.ejemplo ? `<br><span class="res-ej2">${esc(azum(f.ejemplo))}</span>` : ''}` +
          `${f.verificar ? `<br><span class="sello resp">Verificar con hablante</span> <span class="res-nota">${esc(f.verificar)}</span>` : ''}</li>`).join('') + '</ul>' : '') +
        (unLema ? `<p><a class="btn sec" href="conjugar.html?v=${encodeURIComponent(v.mz)}">Conjugar este verbo</a></p>` : '');
    } else if (e.t === 'suf') {
      cuerpo = `<h3 class="mz">${/^[a-zñü]+$/.test(v.morfema) ? '-' : ''}${esc(azum(v.morfema))}</h3><p class="res-es">${esc(v.funcion || '')}</p>` +
        `<p class="res-meta">${esc([v.tipo, v.modo, v.persona && v.persona + ' persona', v.numero].filter(Boolean).join(' · '))}</p>` +
        (v.variantes && v.variantes !== v.morfema ? `<p class="res-meta">Variantes: ${esc(v.variantes)}</p>` : '') +
        (v.ejemplo ? `<p class="res-ej"><span class="mz">${esc(azum(v.ejemplo))}</span>${v.segmentado ? ` <span class="res-seg">${esc(v.segmentado)}</span>` : ''} <span class="es">${esc(v.es || '')}</span></p>` : '') +
        (v.nota ? `<p class="res-nota">${esc(azum(v.nota))}</p>` : '');
    } else {
      cuerpo = `<h3 class="mz">${esc(azum(v.mz))}</h3><p class="res-es">${esc(v.es)}</p>` +
        `<p class="res-meta">${esc([v.situacion, v.registro].filter(Boolean).join(' · '))}</p>` +
        (v.ejemplo && v.ejemplo !== v.mz ? ejemplo(v.ejemplo, v.ejemplo_es) : '');
    }
    return `<li class="res res-${e.t}${e.val === 'Respaldada' ? ' es-resp' : ''}"><div class="res-cab"><span class="res-tipo">${TIPOS[e.t]}</span>${sello(e)}</div>${cuerpo}${avisos(e)}</li>`;
  }

  function busca() {
    const q = plano(azum(caja.value.replace(/^-+|-+$/g, '')));
    const base = TODO.filter(e => !soloVal.checked || (e.val === 'Validada' && !e.ver));
    document.body.classList.toggle('buscando', q.length > 0);
    $('#bq-borrar').hidden = !caja.value;
    if (!q) { salida.innerHTML = ''; estado.textContent = TODO.length ? `${TODO.length} entradas en el banco de datos.` : ''; pintaFiltros(null); return; }
    const hallados = base.map(e => [puntos(e, q), e]).filter(x => x[0] > 0)
      .sort((a, b) => b[0] - a[0] || a[1].pm.length - b[1].pm.length || a[1].pm.localeCompare(b[1].pm));
    const cuenta = { todo: hallados.length, voc: 0, verbo: 0, suf: 0, exp: 0 };
    hallados.forEach(x => cuenta[x[1].t]++);
    pintaFiltros(cuenta);
    const lista = hallados.filter(x => tipo === 'todo' || x[1].t === tipo);
    estado.textContent = lista.length ? `${lista.length} ${lista.length === 1 ? 'resultado' : 'resultados'} para «${caja.value.trim()}».`
      : `Sin resultados para «${caja.value.trim()}». Si la palabra falta en el banco de datos, no la inventamos: pregúntale a tu kimelfe.`;
    salida.innerHTML = lista.slice(0, limite).map(x => tarjeta(x[1])).join('') +
      (lista.length > limite ? `<li class="res-mas"><button type="button" class="btn sec" id="bq-mas">Mostrar más (${lista.length - limite})</button></li>` : '');
  }

  function pintaFiltros(c) {
    filtros.querySelectorAll('button').forEach(b => {
      const k = b.dataset.tipo;
      b.setAttribute('aria-pressed', k === tipo);
      b.querySelector('i').textContent = c ? c[k] : '';
    });
  }

  let t = null;
  caja.addEventListener('input', () => { clearTimeout(t); limite = 30; t = setTimeout(busca, 120); });
  $('#bq-form').addEventListener('submit', e => { e.preventDefault(); busca(); caja.blur(); });
  soloVal.addEventListener('change', busca);
  filtros.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tipo = b.dataset.tipo; limite = 30; busca(); });
  salida.addEventListener('click', e => { if (e.target.closest('#bq-mas')) { limite += 30; busca(); } });
  $('#bq-ejemplos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; caja.value = b.textContent; busca(); });
  $('#bq-borrar').addEventListener('click', () => { caja.value = ''; busca(); caja.focus(); });

  estado.textContent = 'Cargando el banco de datos…';
  Promise.all(['vocabulario', 'verbos', 'sufijos', 'expresiones'].map(n => fetch(`datos/${n}.json`).then(r => r.json())))
    .then(([voc, verbos, suf, exp]) => {
      TODO = [...voc.map(v => prepara(v, 'voc')), ...verbos.map(v => prepara(v, 'verbo')), ...suf.map(v => prepara(v, 'suf')), ...exp.map(v => prepara(v, 'exp'))];
      const q = new URLSearchParams(location.search).get('q');
      if (q) caja.value = q;
      busca();
    })
    .catch(() => { estado.textContent = 'No se pudo cargar el banco de datos. Revisa tu conexión y vuelve a intentarlo.'; });
})();
