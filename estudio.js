/* Wiñokintun mapuzugun mew · Estudio: la ruta de las 15 sesiones (avance.js) */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const f = Ruta.faja($('#faja'));
  if (f.empezo) $('#es-cuenta').textContent = f.hechas === 15 ? 'Completaste las 15 sesiones. Puedes repasar cualquiera cuando quieras.' : `Llevas ${f.hechas} de 15 sesiones. Cada sesión tiene cuatro pasos: ${Ruta.PASOS.map(p => p[0]).join(', ')}.`;
  $('#unidades').innerHTML = Ruta.UNIDADES.map(u => {
    const ss = f.lista.filter(s => s.g === u.n), h = ss.filter(s => s.hecha).length;
    return `<section class="unidad" id="unidad-${u.n}" aria-labelledby="u-${u.n}"><div class="un-cab"><p class="un-n">Unidad ${u.n} · ${h ? `${h} de ${ss.length} sesiones completas` : `${ss.length} sesiones`}</p>` +
      `<h2 id="u-${u.n}"><span lang="arn">${u.t}</span><small>${u.es}</small></h2><p>${u.d}</p><a href="b1-guia-${u.n}.html">Ejercicios y palabras de la unidad</a></div><ol class="camino" data-u="${u.n}"></ol></section>`;
  }).join('');
  document.querySelectorAll('.camino').forEach(c => Ruta.camino(c, +c.dataset.u));
  /* La ruta se dibuja después de cargar: recién ahora existe el destino de #unidad-N */
  const meta = /^#unidad-\d$/.test(location.hash) && $(location.hash);
  if (meta) meta.scrollIntoView({ behavior: 'instant' });
})();

/* Buscador global sobre datos/*.json
   Busca en vocabulario, verbos, sufijos, expresiones y reglas validadas (Diccionario maestro v6).
   No inventa nada: solo muestra lo que está en el banco de datos, con su validación a la vista. */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const caja = $('#bq'); if (!caja) return;
  const salida = $('#bq-res'), estado = $('#bq-estado'), filtros = $('#bq-filtros'), soloVal = $('#bq-validadas');

  const TIPOS = { voc: 'Vocabulario', verbo: 'Verbo', suf: 'Sufijo', exp: 'Expresión', regla: 'Regla validada' };
  const PLURAL = { voc: 'palabras del vocabulario', verbo: 'verbos', suf: 'sufijos', exp: 'expresiones', regla: 'reglas validadas' };
  /* El sitio escribe iñche; por si el banco de datos trae «inche» en algún ejemplo */
  const azum = s => String(s ?? '').replace(/(^|[^a-zñüA-ZÑÜ])([Ii])nch(?=e|iñ|iw)/g, '$1$2ñch');
  const esc = s => azum(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* Para comparar: sin mayúsculas, sin tildes, y sin distinguir ü / u ni ñ / n */
  const plano = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

  let TODO = [], tipo = 'todo', limite = 30, VOZ = {};
  /* Voz grabada (audios/frases.json): pregunta y afirmación se distinguen */
  const claveVoz = t => plano(azum(t)) + (/\?/.test(t) ? '?' : '');
  const oye = mz => { const src = VOZ[claveVoz(mz)]; return src ? `<button type="button" class="oir" data-src="${esc(src)}" aria-label="Escuchar: ${esc(mz)}" title="Escuchar (voz de Cristian)"></button>` : ''; };

  function prepara(v, t) {
    const e = { t, id: v.id, val: v.validacion, ver: v.verificar, d: v };
    if (t === 'suf') { e.mz = v.morfema; e.es = v.funcion || v.es; e.resto = [v.variantes, v.ejemplo, v.es, v.segmentado, v.nota, v.tipo, v.formula].join(' '); }
    else if (t === 'verbo') { e.mz = v.mz; e.es = v.es; e.resto = [v.campo, v.raiz, v.otras, v.atestiguadas, v.ejemplo, v.ejemplo_es].join(' '); }
    else if (t === 'voc') { e.mz = v.mz; e.es = v.es; e.resto = [v.tipo, v.contexto, v.otras, v.ejemplo, v.ejemplo_es].join(' '); }
    else if (t === 'regla') { e.mz = v.regla; e.es = v.contenido; e.val = 'Validada'; e.resto = [v.ambito, v.fuente].join(' '); }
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

  const sello = e => e.t === 'regla' ? '<span class="sello val">Hablantes</span>'
    : e.val === 'Respaldada' ? '<span class="sello resp">Respaldada</span>'
    : `<span class="sello val">Validada${e.d.origen ? ' · ' + esc(e.d.origen) : ''}</span>`;
  const avisos = e =>
    (e.val === 'Respaldada' ? '<p class="aviso-resp"><b>Respaldada:</b> aparece en dos fuentes escritas y falta confirmarla con hablantes. Verifícala antes de usarla.</p>' : '') +
    (e.ver ? `<p class="aviso-resp"><b>Por verificar con hablante:</b> ${esc(e.ver)}</p>` : '') +
    (e.d.fuente_fuera ? '<p class="res-nota">Solo citada en libros que no están en el proyecto: no se pudo volver a verificar.</p>' : '') +
    (e.t === 'suf' ? '<p class="res-nota">El catálogo de sufijos no está revisado fila por fila. Si contradice una regla validada, vale la regla.</p>' : '');
  const ejemplo = (mz, es) => mz ? `<p class="res-ej"><span class="mz">${esc(mz)}</span>${es ? ` <span class="es">${esc(es)}</span>` : ''}</p>` : '';
  const FINAL = { vocal: 'raíz en vocal', consonante: 'raíz en consonante', i: 'raíz en i', 'ü': 'raíz en ü (se conjuga como vocal)', 'por verificar': 'raíz por verificar', 'forma única': 'forma única' };
  /* Verbos que la tabla de conjugación puede armar: un lema, raíz clara y coherente con el lema */
  const conjugable = v => /^[a-zñü]+$/.test(v.mz) && v.raiz && ['vocal', 'consonante', 'i', 'ü'].includes(v.final) &&
    v.mz === v.raiz + (v.final === 'consonante' ? 'ün' : 'n');

  function tarjeta(e) {
    const v = e.d;
    let cuerpo = '';
    if (e.t === 'voc') {
      cuerpo = `<h3 class="mz">${esc(v.mz)}</h3><p class="res-es">${esc(v.es)}</p>` +
        `<p class="res-meta">${esc([v.tipo, v.contexto].filter(Boolean).join(' · '))}</p>` +
        (v.otras ? `<p class="res-meta">Otras grafías: ${esc(v.otras)}</p>` : '') + ejemplo(v.ejemplo, v.ejemplo_es);
    } else if (e.t === 'verbo') {
      const meta = [v.raiz ? `Raíz <b class="mz">${esc(v.raiz)}-</b>` : v.raiz_dudosa ? `Raíz <b class="mz">${esc(v.raiz_dudosa)}</b>` : '', FINAL[v.final] || '',
        v.estado ? 'estado ' + esc(v.estado) : '', esc(v.transitividad || ''), esc(v.campo || '')].filter(Boolean).join(' · ');
      cuerpo = `<h3 class="mz">${esc(v.mz)}</h3><p class="res-es">${esc(v.es)}${v.aclaracion ? ` (${esc(v.aclaracion)})` : ''}</p>` +
        `<p class="res-meta">${meta}</p>` +
        (v.otras ? `<p class="res-meta">Otras grafías: ${esc(v.otras)}</p>` : '') +
        (v.atestiguadas ? `<p class="res-atest"><b>Formas atestiguadas:</b> ${esc(v.atestiguadas)}</p>` : '') +
        ejemplo(v.ejemplo, v.ejemplo_es) +
        (conjugable(v) ? `<p><a class="btn sec" href="conjugar.html?v=${encodeURIComponent(v.mz)}">Conjugar este verbo</a></p>` : '');
    } else if (e.t === 'suf') {
      cuerpo = `<h3 class="mz">${/^[a-zñü]+$/.test(v.morfema) ? '-' : ''}${esc(v.morfema)}</h3><p class="res-es">${esc(v.funcion || '')}</p>` +
        `<p class="res-meta">${esc([v.tipo, v.formula].filter(Boolean).join(' · '))}</p>` +
        (v.variantes && v.variantes !== v.morfema ? `<p class="res-meta">Variantes: ${esc(v.variantes)}</p>` : '') +
        (v.ejemplo ? `<p class="res-ej"><span class="mz">${esc(v.ejemplo)}</span>${v.segmentado ? ` <span class="res-seg">${esc(v.segmentado)}</span>` : ''} <span class="es">${esc(v.es || '')}</span></p>` : '') +
        (v.nota ? `<p class="res-nota">${esc(v.nota)}</p>` : '');
    } else if (e.t === 'regla') {
      cuerpo = `<h3>${esc(v.regla)}</h3><p class="res-es">${esc(v.contenido)}</p>` +
        `<p class="res-meta">${esc([v.ambito, v.fuente && 'Fuente: ' + v.fuente].filter(Boolean).join(' · '))}</p>`;
    } else {
      cuerpo = `<h3 class="mz">${esc(v.mz)}</h3><p class="res-es">${esc(v.es)}</p>` +
        `<p class="res-meta">${esc([v.situacion, v.registro].filter(Boolean).join(' · '))}</p>` +
        (v.ejemplo && v.ejemplo !== v.mz ? ejemplo(v.ejemplo, v.ejemplo_es) : '');
    }
    if (e.t !== 'suf' && e.t !== 'regla') cuerpo = cuerpo.replace('</h3>', oye(v.mz) + '</h3>');
    return `<li class="res res-${e.t}${e.val === 'Respaldada' ? ' es-resp' : ''}"><div class="res-cab"><span class="res-tipo">${TIPOS[e.t]}</span>${sello(e)}</div>${cuerpo}${avisos(e)}</li>`;
  }

  function busca() {
    const q = plano(azum(caja.value.replace(/^-+|-+$/g, '')));
    const base = TODO.filter(e => !soloVal.checked || (e.val === 'Validada' && !e.ver));
    /* Sin texto y con un tipo elegido se puede hojear ese tipo completo (por ejemplo, todas las reglas) */
    const hojea = !q && tipo !== 'todo';
    document.body.classList.toggle('buscando', q.length > 0 || hojea);
    $('#bq-borrar').hidden = !caja.value && !hojea;
    if (!q && !hojea) { salida.innerHTML = ''; estado.textContent = TODO.length ? `${TODO.length} entradas en el banco de datos.` : ''; pintaFiltros(null); return; }
    const hallados = hojea ? base.map(e => [1, e])
      : base.map(e => [puntos(e, q), e]).filter(x => x[0] > 0)
        .sort((a, b) => b[0] - a[0] || a[1].pm.length - b[1].pm.length || a[1].pm.localeCompare(b[1].pm));
    const cuenta = { todo: hallados.length, voc: 0, verbo: 0, suf: 0, exp: 0, regla: 0 };
    hallados.forEach(x => cuenta[x[1].t]++);
    pintaFiltros(cuenta);
    const lista = hallados.filter(x => tipo === 'todo' || x[1].t === tipo);
    estado.textContent = hojea ? `${lista.length} ${PLURAL[tipo]} en el banco de datos.`
      : lista.length ? `${lista.length} ${lista.length === 1 ? 'resultado' : 'resultados'} para «${caja.value.trim()}».`
      : `Sin resultados para «${caja.value.trim()}». Si la palabra falta en el banco de datos, no la inventamos: pregúntale a tu kimelfe.`;
    salida.innerHTML = lista.slice(0, limite).map(x => tarjeta(x[1])).join('') +
      (lista.length > limite ? `<li class="res-mas"><button type="button" class="btn sec" id="bq-mas">Mostrar más (${lista.length - limite})</button></li>` : '');
  }

  function pintaFiltros(c) {
    filtros.querySelectorAll('button').forEach(b => {
      const k = b.dataset.tipo;
      b.setAttribute('aria-pressed', k === tipo);
      b.querySelector('i').textContent = c ? c[k] : '';
      if (k === tipo && filtros.scrollWidth > filtros.clientWidth) filtros.scrollLeft = Math.max(0, b.offsetLeft - filtros.offsetLeft - 8);
    });
  }

  let t = null;
  caja.addEventListener('input', () => { clearTimeout(t); limite = 30; t = setTimeout(busca, 120); });
  $('#bq-form').addEventListener('submit', e => { e.preventDefault(); busca(); caja.blur(); });
  soloVal.addEventListener('change', busca);
  filtros.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tipo = b.dataset.tipo; limite = 30; busca(); });
  salida.addEventListener('click', e => { if (e.target.closest('#bq-mas')) { limite += 30; busca(); } });
  const voz = new Audio();
  salida.addEventListener('click', e => {
    const b = e.target.closest('.oir'); if (!b) return;
    salida.querySelectorAll('.oir.suena').forEach(x => x.classList.remove('suena'));
    voz.src = b.dataset.src; voz.currentTime = 0; b.classList.add('suena');
    voz.onended = voz.onerror = () => b.classList.remove('suena');
    voz.play().catch(() => b.classList.remove('suena'));
  });
  $('#bq-ejemplos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; caja.value = b.textContent; busca(); });
  $('#bq-borrar').addEventListener('click', () => { caja.value = ''; tipo = 'todo'; busca(); caja.focus(); });
  /* Enlaces del propio Estudio, como «Reglas validadas» (estudio.html?tipo=regla) */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-tipo]'); if (!a) return;
    e.preventDefault(); tipo = a.dataset.tipo; caja.value = ''; limite = 30; busca();
    $('.buscador').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  estado.textContent = 'Cargando el banco de datos…';
  const NOMBRES = ['vocabulario', 'verbos', 'sufijos', 'expresiones', 'reglas'], CLAVES = ['voc', 'verbo', 'suf', 'exp', 'regla'];
  const frases = fetch('audios/frases.json').then(r => r.ok ? r.json() : null).catch(() => null);
  Promise.all([...NOMBRES.map(n => fetch(`datos/${n}.json`).then(r => r.json())), frases])
    .then(listas => {
      const fr = listas.pop();
      if (fr && Array.isArray(fr.frases)) fr.frases.filter(f => !f.voz).forEach(f => { const k = claveVoz(f.mz); VOZ[k] = VOZ[k] || 'audios/' + f.archivo; });
      TODO = listas.flatMap((l, k) => l.map(v => prepara(v, CLAVES[k])));
      const par = new URLSearchParams(location.search);
      if (par.get('q')) caja.value = par.get('q');
      if (TIPOS[par.get('tipo')]) tipo = par.get('tipo');
      busca();
    })
    .catch(() => { estado.textContent = 'No se pudo cargar el banco de datos. Revisa tu conexión y vuelve a intentarlo.'; });
})();

document.querySelectorAll('[data-unidad]').forEach(a=>{
 const g=window.KM?.lee('km-b1',{})?.['g'+a.dataset.unidad];
 const n=Object.values(g?.ses || {}).filter(Array.isArray).length;
 if(n) a.querySelector('.entrar').textContent='Repasar o continuar · '+n+(n===1?' sesión completada':' sesiones completadas')+' →';
});
