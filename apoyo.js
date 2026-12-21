/* Wiñokintun mapuzugun mew · Mapuzugun básico
   - En basico.html: tarjetas de las guías imprimibles de Básico 1 y vocabulario base.
   - En b1-guia-N.html: el apoyo web de una guía: PDF, partes, ejercicios con audio y diccionario.
   Los datos salen de datos/basico1.json (scripts/arma_basico1.py). Solo voz real (audios/).
   ◇ = forma armada por regla: va en el diccionario con aviso y nunca en los ejercicios. */
(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mezcla = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const nucleo = t => String(t).toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-záéíóúñü0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const parecidos = (a, b) => { const x = nucleo(a), y = nucleo(b); return !x || !y || x === y || x.includes(y) || y.includes(x); };
  /* Para el dictado: sin mayúsculas, sin signos y sin diéresis (ü = u, ñ = n) */
  const plano = t => nucleo(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ñ/g, 'n');
  const NUM = ['0', 'kiñe', 'epu', 'küla', 'meli', 'kechu', 'kayu', 'reqle', 'pura', 'aylla', 'mari'];
  const PERS = { 0: ['●', '--inche', 'iñche'], 1: ['■', '--eymi', 'eymi'], 2: ['▲', '--fey', 'fey'] };
  const COLOR = ['--inche', '--eymi', '--fey', '--kallfu'];
  const POR_RONDA = 8, CLAVE = 'km-b1';
  const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } };
  const guarda = d => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) {} };

  const voz = new Audio();
  function suena(a, boton, lento) {
    $$('.suena').forEach(o => o !== boton && o.classList.remove('suena'));
    voz.pause(); voz.src = 'audios/' + a; voz.currentTime = 0; voz.playbackRate = lento ? 0.75 : 1;
    if (boton) boton.classList.add('suena');
    voz.onended = voz.onerror = () => boton && boton.classList.remove('suena');
    voz.play().catch(() => boton && boton.classList.remove('suena'));
  }
  const oir = (x, etq) => x.a ? `<button type="button" class="oir" data-a="${esc(x.a)}" aria-label="Escuchar: ${esc(etq || x.mz)}"></button>` : '';
  function activaOir(c) { $$('.oir[data-a]', c).forEach(b => b.addEventListener('click', () => suena(b.dataset.a, b))); }

  const main = $('main[data-b1]');
  if (!main) return;
  fetch('datos/basico1.json').then(r => r.json()).then(D => {
    if (main.dataset.b1 === 'inicio') return portada(D);
    const G = D.guias.find(g => String(g.n) === main.dataset.b1);
    if (G) guia(G, D);
  }).catch(() => { main.insertAdjacentHTML('beforeend', '<p class="pr-nota">No se pudo cargar el material. Revisa la conexión y vuelve a abrir la página.</p>'); });

  /* ---------------- Portada: Mapuzugun básico ---------------- */
  function portada(D) {
    const caja = $('#b1-guias');
    caja.innerHTML = D.guias.map(g =>
      `<li class="b1-guia" style="--c:var(${COLOR[g.n - 1]})"><a class="b1-guia-ir" href="b1-guia-${g.n}.html">` +
        `<span class="num" aria-hidden="true">${g.n}</span><span><small>${esc(g.modulo)} · ${esc(g.sesiones)}</small><b>Guía ${g.n} · <span lang="arn">${esc(g.titulo)}</span></b>` +
        `<span class="sub">${esc(g.sub)}</span><span class="ir">Abrir el apoyo: audios, diccionario y ejercicios ›</span></span></a>` +
        `<p class="b1-pdf"><a class="btn sec" href="${esc(g.pdf.color)}" download>PDF a color</a><a class="btn sec" href="${esc(g.pdf.byn)}" download>PDF blanco y negro</a></p></li>`).join('') +
      D.proximas.map(g =>
        `<li class="b1-guia pronto"><div class="b1-guia-ir"><span class="num" aria-hidden="true">${g.n}</span><span><small>${esc(g.modulo)} · ${esc(g.sesiones)}</small>` +
        `<b>Guía ${g.n} · <span lang="arn">${esc(g.titulo)}</span></b><span class="sub">${esc(g.sub)}</span><span class="etq-pronto">En preparación</span></span></div></li>`).join('');
    const v = $('#b1-voc');
    v.innerHTML = D.vocabulario.map((t, k) =>
      `<details class="b1-voc"${k === 0 ? ' open' : ''}><summary>${esc(t.tema)} <small>${t.items.length} palabras</small></summary><ul class="dic">` +
      t.items.map(x => `<li>${oir(x)}<b class="mz" lang="arn">${esc(x.mz)}</b> <span class="es">${esc(x.es)}</span>` +
        (x.guia ? ` <a class="dic-guia" href="b1-guia-${x.guia}.html">Guía ${x.guia}</a>` : '') + '</li>').join('') + '</ul></details>').join('');
    activaOir(v);
  }

  /* ---------------- Apoyo de una guía ---------------- */
  /* Una ronda es una lista de pasos. Un ejercicio suelto es un paso; la ruta de una sesión son cinco:
     oír el modelo, escucha y elige, armar, decir y grabarse, y test. Lo fallado vuelve al final de la
     ronda (una vez) y queda guardado para la próxima visita (km-b1, gN.fall). */
  let DATOS = null, G = null, modo = null, ronda = [], i = 0, pts = 0, total = 0, falladas = [], repetidas = new Set();
  let pasos = [], paso = 0, rutaSes = null;
  const inicio = () => $('#ap-inicio'), juego = () => $('#ap-juego');
  const sirve = x => x.a && !x.d;                       // ejercicios: solo con audio y sin ◇
  const clave = x => x.mz || x.orden || x.f || x.p;
  const corta = x => x.mz.split(' ').length <= 8;
  const MODOS = {
    modelo: { t: 'Oír el modelo', d: 'Escuchas las frases de la sesión. Cada frase aparece escrita después de oírla.' },
    escucha: { t: 'Escucha y elige', d: 'Oyes una frase y marcas qué significa.', pool: () => G.items.filter(sirve) },
    inversa: { t: 'Del español al mapuzugun', d: 'Lees la frase en español y eliges cómo se dice.', pool: () => G.items.filter(sirve) },
    armar: { t: 'Arma la palabra', d: 'Armas la palabra con fichas, o la frase en orden.', pool: () => G.armar },
    decir: { t: 'Decir y grabarte', d: 'Oyes la frase, la dices en voz alta y, si quieres, te grabas para comparar. Nadie te califica.', pool: () => G.items.filter(x => sirve(x) && corta(x)) },
    test: { t: 'Test de alternativas', d: 'Preguntas sobre lo que explica la guía.', pool: () => G.test },
    dictado: { t: 'Dictado', d: 'Oyes y escribes. La ü y la ñ cuentan.', pool: () => G.items.filter(x => sirve(x) && x.mz.split(' ').length <= 5) },
  };
  const SUELTOS = ['escucha', 'inversa', 'armar', 'decir', 'test', 'dictado'];
  const memG = () => { const m = lee(), k = 'g' + G.n; m[k] = m[k] || {}; return [m, m[k]]; };

  function guia(g, D) {
    G = g; DATOS = D;
    document.title = `Guía ${g.n} · ${g.titulo} · Mapuzugun básico`;
    $('#ap-titulo').innerHTML = `Guía ${g.n} · <span lang="arn">${esc(g.titulo)}</span><small>${esc(g.modulo)} · ${esc(g.sesiones)}</small>`;
    $('#ap-pdf').innerHTML = `<a class="btn" href="${esc(g.pdf.color)}" download>Descargar la guía a color</a><a class="btn sec" href="${esc(g.pdf.byn)}" download>Blanco y negro</a>`;
    $('#ap-partes').innerHTML = g.partes.map(p => `<li><b>${p.p}.</b> ${esc(p.t)} <small>${esc(p.s)}</small></li>`).join('');
    pintaRuta();
    pintaPistas();
    pintaModos();
    pintaDic();
    $('#ap-web').innerHTML = g.web.map(w => `<li><a class="guia-fila" href="${esc(w.href)}" style="--c:var(--kallfu)"><span class="num" aria-hidden="true">+</span><span><b>${esc(w.t)}</b><small>${esc(w.s)}</small></span><span class="avance"></span></a></li>`).join('');
  }

  /* Sesiones de la guía, según la sesión que la guía impresa indica en cada parte */
  function sesiones() {
    const S = {};
    G.partes.forEach(p => (p.s.match(/\d+/g) || []).forEach(n => { (S[n] = S[n] || []).push(p); }));
    return Object.keys(S).map(Number).sort((a, b) => a - b).map(n => ({ n, partes: S[n].map(p => p.p), titulos: S[n].map(p => p.t) }));
  }
  function pintaRuta() {
    const [, m] = memG(), hechas = m.ses || {};
    const ss = sesiones(), sigue = ss.find(s => !hechas[s.n])?.n;
    $('#ap-ruta').innerHTML = '<ol class="ap-sesiones">' + ss.map(s => {
      const h = hechas[s.n], ficha = G.taller.find(t => t.n === s.n);
      return `<li><button type="button" class="ap-ses${s.n === sigue ? ' sigue' : ''}${h ? ' hecha' : ''}" data-s="${s.n}">` +
        `<span class="num" aria-hidden="true">${h ? '✓' : s.n}</span><span><b>Sesión ${s.n} · ${esc(ficha.t)}</b><small>${esc(ficha.meta)}</small>` +
        (h ? `<small class="ap-ses-res">Completada: ${h[0]} de ${h[1]} respuestas. Puedes repetirla.</small>` : s.n === sigue ? '<small class="ap-ses-res">Tu próxima sesión · Empezar</small>' : '') + `</span></button><a class="a-cuaderno" href="cuaderno.html#sesion-${s.n}">Ensayar la sesión ${s.n}</a></li>`;
    }).join('') + '</ol>';
    $$('#ap-ruta .ap-ses').forEach(b => b.addEventListener('click', () => ruta(ss.find(s => s.n === +b.dataset.s))));
  }

  /* Pistas de escucha: mismo número y mismo orden que la guía impresa. La respuesta se ve al final. */
  function pintaPistas() {
    const ps = G.pistas || [];
    $('#ap-pistas').closest('section').hidden = !ps.length;
    $('#ap-pistas').innerHTML = ps.map(p => `<div class="ap-pista"><h3>${p.p}. ${esc(p.t)}</h3><p>${esc(p.d)}</p><ol class="ap-pista-n">` +
      p.n.map((x, k) => `<li>${x.a ? `<button type="button" class="oir" data-a="${esc(x.a)}" aria-label="Pista ${k + 1}"></button>` : ''}<span>Pista ${k + 1}</span>` +
        (x.a ? '' : ' <small class="audio-pendiente">audio pendiente</small>') + '</li>').join('') + '</ol>' +
      `<details class="ap-pista-r"><summary>Ver las respuestas</summary><ol>${p.n.map(x => `<li lang="arn">${esc(x.r)}</li>`).join('')}</ol></details></div>`).join('');
    activaOir($('#ap-pistas'));
  }

  function pintaModos() {
    const [, mem] = memG();
    $('#ap-modos').innerHTML = SUELTOS.map((k, j) => {
      const m = MODOS[k], n = m.pool().length, ult = mem[k];
      return `<button type="button" class="es-tema" data-m="${k}" style="--c:var(${['--inche', '--eymi', '--fey', '--kallfu', '--ocre', '--inche'][j]})"${n < 4 ? ' disabled' : ''}>` +
        `<b>${m.t}</b><span>${m.d} · ${Math.min(k === 'decir' ? 4 : POR_RONDA, n)} por ronda</span>` + (ult ? `<small>Última ronda: ${ult[0]} de ${ult[1]}</small>` : '') + '</button>';
    }).join('');
    $$('#ap-modos .es-tema').forEach(b => b.addEventListener('click', () => empieza(b.dataset.m)));
  }

  function pintaDic() {
    const sin = G.items.filter(x => !x.a).length;
    $('#ap-dic').innerHTML = G.partes.map((p, k) => {
      const xs = G.items.filter(x => x.p === p.p);
      if (!xs.length) return '';
      return `<details class="b1-voc"${k === 0 ? ' open' : ''}><summary>${p.p}. ${esc(p.t)} <small>${xs.length}</small></summary><ul class="dic">` +
        xs.map(x => `<li>${oir(x)}<b class="mz" lang="arn">${esc(x.mz)}</b>${x.d ? ' <span class="diamante" title="Armada por regla: verificar con hablante">◇</span>' : ''} <span class="es">${esc(x.es)}</span>` +
          (x.nota ? ` <small class="dic-nota">${esc(x.nota)}</small>` : '') + (x.a ? '' : ' <small class="audio-pendiente">audio pendiente</small>') + '</li>').join('') + '</ul></details>';
    }).join('');
    const avisos = [];
    if (G.items.some(x => x.d)) avisos.push('◇ indica una forma por confirmar con hablantes. No se usa en los ejercicios.');
    if (sin) avisos.push('Las entradas sin audio pueden leerse y quedan fuera de los ejercicios de escucha.');
    $('#ap-dic-nota').hidden = !avisos.length;
    $('#ap-dic-nota').textContent = avisos.join(' ');
    activaOir($('#ap-dic'));
  }

  /* Arma una ronda: primero lo fallado en visitas anteriores, después el resto al azar.
     En la Guía 2, las rondas de frases traen dos del chalin (Guía 1) para repasar. */
  function rondaDe(m, pool, n) {
    const [, mem] = memG(), fall = mem.fall || [];
    const antes = pool.filter(x => fall.includes(clave(x))).slice(0, 3);
    let r = antes.concat(mezcla(pool.filter(x => !antes.includes(x)))).slice(0, n);
    const G1 = G.n === 2 && DATOS && DATOS.guias.find(g => g.n === 1);
    if (G1 && ['escucha', 'inversa', 'dictado', 'decir'].includes(m)) {
      const m1 = lee().g1 || {}, f1 = m1.fall || [];
      const p1 = G1.items.filter(x => sirve(x) && (m !== 'dictado' || x.mz.split(' ').length <= 5) && (m !== 'decir' || corta(x)));
      const rep = p1.filter(x => f1.includes(clave(x))).concat(mezcla(p1)).filter((x, k, a) => a.indexOf(x) === k).slice(0, m === 'decir' ? 1 : 2)
        .map(x => Object.assign({}, x, { rep: 1 }));
      r = r.slice(0, Math.max(1, n - rep.length)).concat(rep);
    }
    return mezcla(r);
  }

  function empieza(m) {
    arranca([{ modo: m, items: rondaDe(m, MODOS[m].pool(), m === 'decir' ? 4 : POR_RONDA) }], null);
  }
  function ruta(s) {
    let its = G.items.filter(x => sirve(x) && s.partes.includes(x.p));
    const repaso = !its.length;                          // sesión de cierre (awkantun, hito): repasa toda la guía
    if (repaso) its = G.items.filter(sirve);
    const deParte = l => repaso ? l : l.filter(x => s.partes.includes(x.pt));
    arranca([
      { modo: 'modelo', items: (repaso ? mezcla(its) : its).slice(0, 10) },
      { modo: 'escucha', items: rondaDe('escucha', its, 6) },
      { modo: 'armar', items: mezcla(deParte(G.armar)).slice(0, 3) },
      { modo: 'decir', items: rondaDe('decir', its.filter(corta), 3) },
      { modo: 'test', items: mezcla(deParte(G.test)).slice(0, 4) },
    ], s);
  }
  function arranca(ps, ses) {
    pasos = ps.filter(p => p.items.length); paso = 0; pts = 0; total = 0; falladas = []; rutaSes = ses;
    if (!pasos.length) return;
    document.body.classList.add('en-sesion');
    inicio().hidden = true; juego().hidden = false;
    entraPaso(); scrollTo(0, 0);
  }
  function entraPaso() {
    modo = pasos[paso].modo; ronda = pasos[paso].items.slice(); i = 0; repetidas = new Set();
    if (pasos.length < 2) return muestra();
    juego().innerHTML = '<div class="pr-cab"><p class="pr-cuenta">Sesión ' + rutaSes.n + ` · paso ${paso + 1} de ${pasos.length}</p>` +
      '<button type="button" class="btn enlace" id="ap-salir">Salir</button>' +
      `<div class="pr-barra" aria-hidden="true"><i style="width:${100 * paso / pasos.length}%"></i></div></div>` +
      `<div class="pr-tarea entra ap-paso"><p class="pr-tipo">Paso ${paso + 1} de ${pasos.length}</p><h2 class="pr-pide" tabindex="-1">${esc(MODOS[modo].t)}</h2>` +
      `<p>${esc(MODOS[modo].d)}</p><ol class="ap-pasos">${pasos.map((p, k) => `<li class="${k < paso ? 'hecho' : k === paso ? 'ahora' : ''}">${esc(MODOS[p.modo].t)}</li>`).join('')}</ol>` +
      '<div class="pr-acciones"><button type="button" class="btn grande" id="ap-vamos">Empezar</button></div></div>';
    $('#ap-salir').addEventListener('click', sale);
    $('#ap-vamos').addEventListener('click', muestra);
    $('.pr-pide', juego()).focus({ preventScroll: true });
  }

  function distractores(x, campo) {
    const choca = (a, b) => a === b || clave(a) === clave(b) || (a.a && a.a === b.a) || (a.g && a.g === b.g) || parecidos(a[campo], b[campo]) || parecidos(a.es, b.es);
    const otros = [];
    for (const y of mezcla(MODOS.escucha.pool())) {
      if (!choca(x, y) && otros.every(z => !choca(z, y))) otros.push(y);
      if (otros.length === 3) break;
    }
    return mezcla([x].concat(otros));
  }

  function cabeza() {
    const que = rutaSes ? `Sesión ${rutaSes.n} · ${MODOS[modo].t}` : MODOS[modo].t;
    return `<div class="pr-cab"><p class="pr-cuenta">${esc(que)} · ${i + 1} de ${ronda.length}</p>` +
      '<button type="button" class="btn enlace" id="ap-salir">Salir</button>' +
      `<div class="pr-barra" role="progressbar" aria-label="Avance de la ronda" aria-valuemin="0" aria-valuemax="${ronda.length}" aria-valuenow="${i}"><i style="width:${100 * i / ronda.length}%"></i></div></div>`;
  }

  function muestra() {
    sueltaVoz();
    if (modo === 'modelo') return modelo();
    const x = ronda[i]; let cuerpo = '', pide = '';
    const otra = repetidas.has(clave(x)) && falladas.includes(x) ? '<p class="ap-otra-vez">Otra vez</p>' : '';
    const rep = x.rep ? '<p class="ap-rep">Repaso de la Guía 1</p>' : '';
    if (modo === 'escucha' || modo === 'dictado') {
      pide = modo === 'escucha' ? '¿Qué significa?' : 'Escucha y escribe';
      cuerpo = `<div class="es-botones"><button type="button" class="es-oir" id="ap-oir" data-a="${esc(x.a)}" aria-label="Escuchar el audio"><span aria-hidden="true"></span>Escuchar</button>` +
        '<button type="button" class="btn sec" id="ap-lento">Más lento</button></div>';
      cuerpo += modo === 'escucha'
        ? '<div class="pr-opciones">' + distractores(x, 'es').map(y => `<button type="button" class="pr-op" data-k="${esc(y.mz)}">${esc(y.es)}</button>`).join('') + '</div>'
        : '<form class="ap-dicta" id="ap-dicta"><label for="ap-txt" class="solo-lector">Escribe lo que oíste</label>' +
          '<input id="ap-txt" type="text" lang="arn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe en mapuzugun">' +
          '<button type="submit" class="btn">Revisar</button></form>';
    } else if (modo === 'inversa') {
      pide = '¿Cómo se dice en mapuzugun?';
      cuerpo = `<p class="ap-es">${esc(x.es)}</p><div class="pr-opciones">` +
        distractores(x, 'mz').map(y => `<button type="button" class="pr-op mz" lang="arn" data-k="${esc(y.mz)}">${esc(y.mz)}</button>`).join('') + '</div>';
    } else if (modo === 'test') {
      pide = esc(x.p);
      cuerpo = '<div class="pr-opciones">' + mezcla(x.o.map((o, k) => [o, k])).map(([o, k]) => `<button type="button" class="pr-op" data-k="${k}">${esc(o)}</button>`).join('') + '</div>';
    } else if (modo === 'armar') {
      const f = fichas(x);
      pide = x.orden ? 'Ordena la frase' : 'Arma la palabra';
      cuerpo = `<p class="ap-es">${esc(x.es)}</p><div class="ap-tira" id="ap-tira" aria-live="polite"><span class="ap-vacio">Toca las fichas en orden</span></div>` +
        '<div class="ap-banco" id="ap-banco">' + mezcla(f.banco).map((p, k) => ficha(p, k)).join('') + '</div>' +
        '<div class="ap-armar-acc"><button type="button" class="btn sec" id="ap-borra">Borrar la última</button><button type="button" class="btn" id="ap-revisa">Revisar</button></div>';
    } else if (modo === 'decir') {
      pide = 'Escucha y dilo en voz alta';
      cuerpo = `<p class="ap-es">${esc(x.es)}</p><div class="es-botones"><button type="button" class="es-oir" id="ap-oir" data-a="${esc(x.a)}" aria-label="Escuchar la voz modelo"><span aria-hidden="true"></span>Voz modelo</button>` +
        '<button type="button" class="btn sec" id="ap-lento">Más lento</button></div>' +
        `<p class="ap-decir mz" lang="arn">${esc(x.mz)}</p>` +
        '<div class="ap-mivoz" id="ap-mivoz"><button type="button" class="btn sec" id="ap-grabar">● Grabarme</button></div>' +
        '<p class="pr-nota">Nadie califica cómo suenas. La grabación no sale de este aparato y se borra al seguir.</p>';
    }
    juego().innerHTML = cabeza() + '<div class="pr-tarea entra">' + rep + otra + `<p class="pr-tipo">${esc(MODOS[modo].t)}</p><h2 class="pr-pide" tabindex="-1">${pide}</h2>` +
      cuerpo + '<div class="pr-fb" role="status" aria-live="polite"></div><div class="pr-acciones"></div></div>';
    $('#ap-salir').addEventListener('click', sale);
    if (modo === 'escucha' || modo === 'dictado' || modo === 'decir') {
      $('#ap-oir').addEventListener('click', () => suena(x.a, $('#ap-oir')));
      $('#ap-lento').addEventListener('click', () => suena(x.a, $('#ap-oir'), true));
      suena(x.a, $('#ap-oir'));
    }
    $$('.pr-op', juego()).forEach(b => b.addEventListener('click', () => responde(b)));
    if (modo === 'dictado') $('#ap-dicta').addEventListener('submit', e => { e.preventDefault(); dicta(); });
    if (modo === 'armar') activaArmar(x);
    if (modo === 'decir') { grabadora(); botonSig(); }
    (modo === 'dictado' ? $('#ap-txt') : $('.pr-pide', juego())).focus({ preventScroll: true });
  }

  /* Oír el modelo: cada frase se ve escrita recién después de oírla (oír antes de leer) */
  function modelo() {
    juego().innerHTML = cabeza().replace(/ · 1 de \d+/, '') + '<div class="pr-tarea entra"><p class="pr-tipo">Oír el modelo</p>' +
      '<h2 class="pr-pide" tabindex="-1">Escucha las frases de esta sesión</h2>' +
      '<p>Toca «Escuchar todo» o cada frase. La frase aparece escrita después de oírla.</p>' +
      '<p><button type="button" class="es-oir" id="ap-todo"><span aria-hidden="true"></span>Escuchar todo</button></p>' +
      '<ol class="ap-modelo">' + ronda.map((x, k) => `<li data-k="${k}"><button type="button" class="oir" data-a="${esc(x.a)}" aria-label="Escuchar la frase ${k + 1}"></button>` +
        `<span><b class="mz oculta" lang="arn">${esc(x.mz)}</b><span class="es">${esc(x.es)}</span></span></li>`).join('') + '</ol>' +
      '<div class="pr-acciones"></div></div>';
    $('#ap-salir').addEventListener('click', sale);
    const muestraTxt = k => $(`.ap-modelo li[data-k="${k}"] .mz`, juego()).classList.remove('oculta');
    const bs = $$('.ap-modelo .oir', juego()), todo = $('#ap-todo');
    let turno = 0, espera;
    function parar() {
      turno++; clearTimeout(espera); voz.pause();
      voz.onended = voz.onerror = null;
      bs.forEach(b => b.classList.remove('suena'));
      todo.textContent = 'Escuchar todo';
    }
    function tocar(k, serie, id) {
      if (!todo.isConnected || id !== turno) return;
      if (k >= bs.length) return parar();
      const boton = bs[k];
      let listo = false;
      const fin = () => {
        if (listo || id !== turno || !boton.isConnected) return;
        listo = true;
        boton.classList.remove('suena'); muestraTxt(k);
        if (serie) espera = setTimeout(() => tocar(k + 1, true, id), 450);
      };
      boton.classList.add('suena');
      voz.src = 'audios/' + boton.dataset.a;
      voz.playbackRate = 1;
      voz.onended = voz.onerror = fin;
      voz.play().catch(fin);
    }
    bs.forEach((b, k) => b.addEventListener('click', () => { parar(); tocar(k, false, turno); }));
    todo.addEventListener('click', () => {
      const detener = todo.textContent === 'Detener';
      parar();
      if (!detener) { todo.textContent = 'Detener'; tocar(0, true, turno); }
    });
    $('#ap-salir').addEventListener('click', parar);
    $('.pr-acciones', juego()).innerHTML = `<button type="button" class="btn grande" id="ap-sig">${paso < pasos.length - 1 ? 'Siguiente paso' : 'Ver resultado'}</button>`;
    $('#ap-sig').addEventListener('click', () => { parar(); finPaso(); });
    $('.pr-pide', juego()).focus({ preventScroll: true });
  }

  /* Grabarse con MediaRecorder: la grabación vive solo en la memoria de esta pantalla */
  let flujo = null, urlVoz = null;
  window.addEventListener('pagehide', () => { voz.pause(); sueltaVoz(); });
  function sueltaVoz() { if (flujo) { flujo.getTracks().forEach(t => t.stop()); flujo = null; } if (urlVoz) { URL.revokeObjectURL(urlVoz); urlVoz = null; } }
  function grabadora() {
    const caja = $('#ap-mivoz');
    if (!navigator.mediaDevices || !window.MediaRecorder) { caja.innerHTML = '<p class="pr-nota">Este navegador no permite grabar. Dila en voz alta igual.</p>'; return; }
    const empieza = async () => {
      try {
        $('#ap-grabar').disabled = true;
        sueltaVoz();
        const entrada = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!caja.isConnected) { entrada.getTracks().forEach(t => t.stop()); return; }
        flujo = entrada;
      }
      catch (e) { caja.innerHTML = '<p class="pr-nota">No se pudo usar el micrófono. Dila en voz alta igual; no pasa nada.</p>'; return; }
      const trozos = [], entrada = flujo;
      let rec, corte;
      try { rec = new MediaRecorder(entrada); rec.start(); }
      catch { sueltaVoz(); caja.textContent = 'No se pudo grabar. Puedes practicar en voz alta.'; return; }
      rec.ondataavailable = e => { if (e.data.size) trozos.push(e.data); };
      rec.onstop = () => {
        clearTimeout(corte); entrada.getTracks().forEach(t => t.stop());
        if (entrada !== flujo || !caja.isConnected) return;
        flujo = null;
        urlVoz = URL.createObjectURL(new Blob(trozos, { type: rec.mimeType || 'audio/webm' }));
        caja.innerHTML = `<p class="pr-rotulo">Tu voz</p><audio controls src="${urlVoz}"></audio><button type="button" class="btn sec" id="ap-grabar">● Grabar otra vez</button>`;
        $('#ap-grabar').addEventListener('click', empieza);
      };
      caja.innerHTML = '<button type="button" class="btn rojo" id="ap-parar">■ Parar</button><span class="pr-grabando">Grabando…</span>';
      $('#ap-parar').addEventListener('click', () => rec.state !== 'inactive' && rec.stop());
      corte = setTimeout(() => rec.state !== 'inactive' && rec.stop(), 10000);
    };
    $('#ap-grabar').addEventListener('click', empieza);
  }

  /* Fichas: «raíz|le:e|la:n|n:0». :e estado, :n negación, :0 :1 :2 persona. Orden: palabras de la frase. */
  function fichas(x) {
    if (x.orden) { const ps = x.orden.toLowerCase().replace(/[¿?¡!.,…]/g, '').split(/\s+/).filter(Boolean).map(t => ({ t, c: 'pal' })); return { ok: ps.map(p => p.t), banco: ps }; }  // sin mayúsculas ni signos: no delatan el orden
    const ps = x.f.split('|').map(s => { const [t, c] = s.split(':'); return { t, c: c || 'raiz' }; });
    const banco = ps.slice();
    const tiene = c => ps.some(p => p.c === c);
    const per = ps.find(p => /^\d$/.test(p.c));
    if (per) { const otras = [['n', '0'], ['ymi', '1'], ['y', '2']].filter(([, c]) => c !== per.c); banco.push(...mezcla(otras).slice(0, 2).map(([t, c]) => ({ t, c }))); }
    if (tiene('e')) { const e = ps.find(p => p.c === 'e'); banco.push({ t: e.t === 'le' ? 'küle' : 'le', c: 'e' }); }
    if (!tiene('n') && tiene('e')) banco.push({ t: 'la', c: 'n' });
    return { ok: ps.map(p => p.t), banco };
  }
  function ficha(p, k) {
    const cls = p.c === 'e' ? 'est' : p.c === 'n' ? 'neg' : p.c === 'pal' ? 'pal' : /^\d$/.test(p.c) ? 'pers' : '';
    const etq = p.c === 'e' ? 'estado' : p.c === 'n' ? 'no' : p.c === 'raiz' ? 'raíz' : /^\d$/.test(p.c) ? PERS[p.c][2] : '';
    const st = /^\d$/.test(p.c) ? ` style="--c:var(${PERS[p.c][1]})"` : '';
    return `<button type="button" class="ficha ap-ficha ${cls}" data-k="${k}" data-t="${esc(p.t)}"${st} lang="arn">` +
      `<b>${/^\d$/.test(p.c) ? `<span class="fig" aria-hidden="true">${PERS[p.c][0]}</span>` : ''}${esc(p.t)}</b>${etq ? `<small>${etq}</small>` : ''}</button>`;
  }
  function activaArmar(x) {
    const tira = $('#ap-tira'), puestas = [];
    const pinta = () => {
      tira.innerHTML = puestas.length ? puestas.map(b => `<span class="ap-puesta" lang="arn">${esc(b.dataset.t)}</span>`).join(x.orden ? ' ' : '<i aria-hidden="true">·</i>')
        : '<span class="ap-vacio">Toca las fichas en orden</span>';
    };
    $$('.ap-ficha').forEach(b => b.addEventListener('click', () => { if (b.disabled) return; b.disabled = true; b.classList.add('usada'); puestas.push(b); pinta(); }));
    $('#ap-borra').addEventListener('click', () => { const b = puestas.pop(); if (b) { b.disabled = false; b.classList.remove('usada'); } pinta(); });
    $('#ap-revisa').addEventListener('click', () => {
      if (!puestas.length) return;
      const ok = fichas(x).ok, dijo = puestas.map(b => b.dataset.t);
      const bien = x.orden ? plano(dijo.join(' ')) === plano(ok.join(' ')) : dijo.join('|') === ok.join('|');
      const palabra = x.orden ? x.orden : ok.join('');
      const a = G.items.find(y => sirve(y) && plano(y.mz) === plano(palabra));
      $$('.ap-ficha, #ap-borra, #ap-revisa').forEach(b => b.disabled = true);
      cierra(bien, `<b class="mz" lang="arn">${esc(palabra)}</b>${x.orden ? '' : ` <span class="es">(${ok.join(' · ')})</span>`} = ${esc(x.es)}` + (a ? oir(a) : ''), x, a);
    });
  }

  function responde(b) {
    const x = ronda[i];
    const bien = modo === 'test' ? b.dataset.k === '0' : b.dataset.k === x.mz;
    $$('.pr-op', juego()).forEach(o => {
      o.disabled = true;
      if (modo === 'test' ? o.dataset.k === '0' : o.dataset.k === x.mz) o.classList.add('ok');
    });
    if (!bien) b.classList.add('mal');
    const txt = modo === 'test' ? esc(x.x) : `<b class="mz" lang="arn">${esc(x.mz)}</b> = ${esc(x.es)}` + oir(x);
    cierra(bien, txt, x, modo === 'inversa' ? x : null);
  }

  /* Dictado: la ü y la ñ cuentan. Si todo calza salvo la diéresis o la tilde de la ñ, es «casi». */
  function dicta() {
    const x = ronda[i], inp = $('#ap-txt'), dijo = inp.value.trim();
    if (!dijo) return;
    inp.disabled = true; $('#ap-dicta button').disabled = true;
    const exacta = nucleo(dijo) === nucleo(x.mz), casi = !exacta && plano(dijo) === plano(x.mz);
    cierra(exacta, `<b class="mz" lang="arn">${esc(x.mz)}</b> = ${esc(x.es)}` +
      (casi ? '<br><small>Casi: escribiste u en vez de ü, o n en vez de ñ. Son sonidos distintos.</small>' : '') +
      (!exacta ? `<br><small>Escribiste: <span lang="arn">${esc(dijo)}</span></small>` : ''), x, null, casi);
  }

  function botonSig() {
    const ultimo = i >= ronda.length - 1;
    $('.pr-acciones', juego()).innerHTML = `<button type="button" class="btn grande" id="ap-sig">${!ultimo ? 'Siguiente' : paso < pasos.length - 1 ? 'Siguiente paso' : 'Ver resultado'}</button>`;
    $('#ap-sig').addEventListener('click', () => { i++; i < ronda.length ? muestra() : finPaso(); });
    if (modo !== 'decir') $('#ap-sig').focus({ preventScroll: true });
  }

  function cierra(bien, html, x, aSonar, casi) {
    const k = clave(x), primera = !repetidas.has(k);
    if (primera) { total++; if (bien) pts++; }
    const [m, mem] = memG(), mg = x.rep ? (m.g1 = m.g1 || {}) : mem;
    /* Sale de la lista de repaso solo si se acierta a la primera en otra ronda: lo que costó hoy vuelve la próxima vez */
    mg.fall = mg.fall || [];
    if (bien && primera) mg.fall = mg.fall.filter(f => f !== k);
    if (!bien) {
      if (!mg.fall.includes(k)) mg.fall.push(k);
      if (!falladas.includes(x)) falladas.push(x);
      if (primera) { repetidas.add(k); ronda.push(x); }
    }
    guarda(m);
    if (window.Personaje) Personaje.di(bien ? 'bien' : 'mal');
    const vuelve = !bien && primera ? ' <small class="ap-vuelve">Vuelve al final de esta ronda.</small>' : '';
    $('.pr-fb', juego()).innerHTML = `<p class="pr-res ${bien ? 'ok' : 'casi'}">${bien ? '¡Kümey!' : casi ? 'Casi.' : 'Welulay.'} ${html}${vuelve}</p>`;
    activaOir($('.pr-fb', juego()));
    if (aSonar && aSonar.a) setTimeout(() => suena(aSonar.a, $('.pr-fb .oir', juego())), 700);
    botonSig();
  }

  function finPaso() { paso++; paso < pasos.length ? entraPaso() : final(); }

  function final() {
    sueltaVoz();
    const [mem, mg] = memG();
    if (rutaSes) { mg.ses = mg.ses || {}; mg.ses[rutaSes.n] = [pts, total]; } else mg[modo] = [pts, total];
    guarda(mem);
    const n = Math.max(1, total);
    if (window.Telar) Telar.agrega({ t: 'escucha', n: total || ronda.length });
    if (window.Personaje && total) Personaje.puntaje(pts, n);
    const r = pts * 10 / n; /* mismo nivel que la voz del personaje (marco.js) */
    const fr = !total ? ['¡Kümey!', 'Dijiste las frases en voz alta. Eso también cuenta.']
      : r >= 9 ? ['Münha kümey amuley tami mapuzugun. ¡Kiñe afafan tati!', 'Va muy bien tu mapuzugun. ¡Un afafan!']
        : r >= 5 ? ['Feley, küme txipay. Petu müley mi pepikawal tüfachi zugü mew.', 'Bien, salió bien. Aún falta prepararse en este tema.']
          : ['Fotxü anay', '¡Pucha! Vuelve a la guía y prueba otra ronda: se aprende de a poco.'];
    const repaso = falladas.map(x => x.o ? `<li>${esc(x.p)} <b>${esc(x.o[0])}</b></li>`
      : (x.f || x.orden) ? `<li><b class="mz" lang="arn">${esc(x.orden || fichas(x).ok.join(''))}</b> <span class="es">${esc(x.es)}</span></li>`
        : `<li>${oir(x)} <b class="mz" lang="arn">${esc(x.mz)}</b> <span class="es">${esc(x.es)}</span></li>`).join('');
    const titulo = rutaSes ? `Sesión ${rutaSes.n} · Guía ${G.n}` : `${MODOS[modo].t} · Guía ${G.n}`;
    juego().innerHTML = '<div class="pr-tarea entra es-final">' +
      `<p class="pr-tipo">${rutaSes ? 'Ruta terminada' : 'Ronda terminada'}</p><h2 class="pr-pide" tabindex="-1">${esc(titulo)}</h2>` +
      (total ? `<div class="puntaje"><span lang="arn">${NUM[pts] || pts}</span><small>${pts} de ${total}</small></div>` : '') +
      `<p class="frase mz" lang="arn">${fr[0]}</p><p class="es">${fr[1]}</p>` +
      (repaso ? `<h3>Para repasar</h3><ul class="es-repaso">${repaso}</ul><p class="pr-nota">Estos vuelven primero en tu próxima ronda.</p>` : '') +
      '<p class="pr-nota">Cada ronda suma una corrida a tu telar en Práctica.</p>' +
      (window.Telar ? `<p class="pr-racha"><b>${esc(Telar.textoRacha())}</b></p><div class="meta-hueco"></div>` : '') +
      '<div class="pr-acciones pr-dos"><button type="button" class="btn grande" id="ap-otra">Ka kiñe<small>Otra vez</small></button>' +
      '<button type="button" class="btn sec grande" id="ap-volver">Volver a la guía</button></div></div>';
    if (window.Telar) Telar.avisa($('.meta-hueco', juego()), false);
    activaOir(juego());
    const ses = rutaSes, m = modo;
    if (ses) $('.pr-acciones', juego()).insertAdjacentHTML('beforebegin',
      `<p><a class="btn" href="cuaderno.html#sesion-${ses.n}">Ensayar esta conversación</a></p>`);
    $('#ap-otra').addEventListener('click', () => { if (window.Personaje) Personaje.di('ka-kine'); ses ? ruta(ses) : empieza(m); });
    $('#ap-volver').addEventListener('click', sale);
    $('.pr-pide', juego()).focus({ preventScroll: true });
  }

  function sale() {
    voz.pause(); sueltaVoz();
    document.body.classList.remove('en-sesion');
    juego().hidden = true; juego().innerHTML = ''; inicio().hidden = false;
    pintaRuta(); pintaModos(); scrollTo(0, 0);
  }
})();
