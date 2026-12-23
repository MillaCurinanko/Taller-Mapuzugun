/* Wiñokintun mapuzugun mew · Solo escuchar
   Oír un audio y elegir lo que significa (o quién lo dice, o qué palabra es). Diez audios por ronda.
   Los audios son la voz real de Cristian (audios/escucha.json sale de frases.json y de los guiones).
   Lo que no se reconoce vuelve primero en la ronda siguiente (localStorage km-escucha). */
(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NUM = ['0', 'kiñe', 'epu', 'küla', 'meli', 'kechu', 'kayu', 'reqle', 'pura', 'aylla', 'mari'];
  const PERS = { 'iñche': ['●', 'p-inche', 'yo'], eymi: ['■', 'p-eymi', 'tú'], fey: ['▲', 'p-fey', 'otra persona'] };
  const POR_RONDA = 10, CLAVE = 'km-escucha';
  const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } };
  const guarda = d => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) {} };
  const mezcla = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const nucleo = t => String(t).toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-záéíóúñü ]/g, ' ').replace(/\s+/g, ' ').trim();
  const parecidos = (a, b) => { const x = nucleo(a), y = nucleo(b); return !x || !y || x === y || x.includes(y) || y.includes(x); };

  const lista = $('#es-temas'), juego = $('#es-juego');
  const voz = new Audio();
  let TEMAS = [], tema = null, ronda = [], i = 0, pts = 0, falladas = [];

  fetch('audios/escucha.json').then(r => r.json()).then(d => {
    TEMAS = d.temas.map(t => {
      t.titulo=t.titulo.replace(/^Guía /,'Unidad ');
      const vistos = new Set();
      return Object.assign({}, t, { items: t.items.filter(x => !vistos.has(x.mz) && vistos.add(x.mz)) });
    }).filter(t => t.items.length >= 4);
    pintaTemas();
  }).catch(() => { lista.innerHTML = '<p class="pr-nota">No se pudieron cargar los audios. Revisa la conexión y vuelve a abrir la página.</p>'; });

  function pintaTemas() {
    const mem = lee();
    lista.innerHTML = TEMAS.map((t, k) => {
      const vuelve = (mem[t.id] || []).length;
      return `<button type="button" class="es-tema" role="listitem" data-k="${k}" style="--c:var(${['--inche', '--eymi', '--fey', '--kallfu', '--rojo', '--choz'][k % 6]})">` +
        `<b>${esc(t.titulo)}</b><span>${esc(t.pide)} · ${t.items.length} audios · ${esc(t.guia)}</span>` +
        (vuelve ? `<small>${vuelve} ${vuelve === 1 ? 'vuelve' : 'vuelven'} de la ronda anterior</small>` : '') + '</button>';
    }).join('');
    $$('.es-tema', lista).forEach(b => b.addEventListener('click', () => empieza(TEMAS[+b.dataset.k])));
  }

  function empieza(t) {
    tema = t; i = 0; pts = 0; falladas = [];
    const mem = lee(), atras = new Set(mem[t.id] || []);
    const antes = mezcla(t.items.filter(x => atras.has(x.id))).slice(0, 4);
    const resto = mezcla(t.items.filter(x => !antes.includes(x)));
    ronda = mezcla(antes.concat(resto.slice(0, POR_RONDA - antes.length)));
    document.body.classList.add('en-sesion');
    $('#es-inicio').hidden = true; juego.hidden = false;
    muestra();
    scrollTo(0, 0);
  }

  function opciones(x) {
    if (tema.tipo === 'persona') return null;
    const campo = tema.tipo === 'escrita' ? 'mz' : 'es';
    // mismo grupo de sinónimos (g) = no sirve de alternativa: habría dos respuestas correctas
    const choca = (a, b) => (a.g && a.g === b.g) || parecidos(a[campo], b[campo]) || (campo === 'mz' && parecidos(a.es, b.es));
    let otros = tema.items.filter(y => y !== x && y.a !== x.a && !choca(y, x));
    if (tema.tipo === 'escrita') { const mismo = otros.filter(y => y.s === x.s); if (mismo.length >= 3) otros = mismo; }
    const elegidos = [];
    for (const y of mezcla(otros)) {
      if (elegidos.every(z => !choca(z, y))) elegidos.push(y);
      if (elegidos.length === 3) break;
    }
    return mezcla([x].concat(elegidos));
  }

  function toca(lento) {
    const x = ronda[i], b = $('#es-oir');
    voz.pause(); voz.src = 'audios/' + x.a; voz.currentTime = 0;
    voz.playbackRate = lento ? 0.75 : 1;
    b && b.classList.add('suena');
    voz.onended = voz.onerror = () => b && b.classList.remove('suena');
    voz.play().catch(() => b && b.classList.remove('suena'));
  }

  function muestra() {
    const x = ronda[i], ops = opciones(x);
    const cab = `<div class="pr-cab"><p class="pr-cuenta">${esc(tema.titulo)} · ${i + 1} de ${ronda.length}</p>` +
      '<button type="button" class="btn enlace" id="es-salir">Salir</button>' +
      `<div class="pr-barra" role="progressbar" aria-label="Avance de la ronda" aria-valuemin="0" aria-valuemax="${ronda.length}" aria-valuenow="${i}"><i style="width:${100 * i / ronda.length}%"></i></div></div>`;
    let cuerpo;
    if (!ops) {
      cuerpo = '<div class="es-grid" role="group" aria-label="Quién lo hace y si es sí o no">' +
        ['iñche', 'eymi', 'fey'].map(p => [false, true].map(no =>
          `<button type="button" class="pr-op es-pers ${PERS[p][1]}" data-p="${p}" data-no="${no}"><span class="fig" aria-hidden="true">${PERS[p][0]}</span> ${p}<small>${no ? 'no (‑la‑)' : 'sí'}</small></button>`).join('')).join('') + '</div>';
    } else {
      const mz = tema.tipo === 'escrita';
      cuerpo = '<div class="pr-opciones">' + ops.map(y => `<button type="button" class="pr-op${mz ? ' mz' : ''}" data-id="${esc(y.id)}"${mz ? ' lang="arn"' : ''}>${esc(mz ? y.mz : y.es)}</button>`).join('') + '</div>';
    }
    juego.innerHTML = cab + '<div class="pr-tarea entra">' +
      `<p class="pr-tipo">Solo escuchar</p><h2 class="pr-pide" tabindex="-1">${esc(tema.pide)}</h2>` +
      '<div class="es-botones"><button type="button" class="es-oir" id="es-oir" aria-label="Escuchar el audio"><span aria-hidden="true"></span>Escuchar</button>' +
      '<button type="button" class="btn sec" id="es-lento">Más lento</button></div>' +
      cuerpo + '<div class="pr-fb" role="status" aria-live="polite"></div><div class="pr-acciones"></div></div>';
    $('#es-oir').addEventListener('click', () => toca(false));
    $('#es-lento').addEventListener('click', () => toca(true));
    $('#es-salir').addEventListener('click', sale);
    $$('.pr-op', juego).forEach(b => b.addEventListener('click', () => responde(b)));
    $('.pr-pide', juego).focus({ preventScroll: true });
    toca(false);
  }

  function responde(b) {
    const x = ronda[i];
    const bien = tema.tipo === 'persona' ? (b.dataset.p === x.p && (b.dataset.no === 'true') === !!x.no) : b.dataset.id === x.id;
    $$('.pr-op', juego).forEach(o => {
      o.disabled = true;
      const ok = tema.tipo === 'persona' ? (o.dataset.p === x.p && (o.dataset.no === 'true') === !!x.no) : o.dataset.id === x.id;
      if (ok) o.classList.add('ok');
    });
    if (bien) pts++; else { b.classList.add('mal'); falladas.push(x); }
    if (window.Personaje) Personaje.di(bien ? 'bien' : 'mal');
    let explica = `<b class="mz" lang="arn">${esc(x.mz)}</b> = ${esc(x.es)}`;
    if (tema.tipo === 'persona') explica = `<b class="mz" lang="arn">${esc(x.mz)}</b>: <span class="chip ${PERS[x.p][1]}">${PERS[x.p][0]} ${x.p}</span>${x.no ? ', con <b>-la-</b> (no)' : ''}. Verbo <b class="mz" lang="arn">${esc(x.v)}</b>: ${esc(x.es)}.`;
    $('.pr-fb', juego).innerHTML = `<p class="pr-res ${bien ? 'ok' : 'casi'}">${bien ? '¡Kümey!' : 'Welulay.'} ${explica}</p>`;
    $('.pr-acciones', juego).innerHTML = `<button type="button" class="btn grande" id="es-sig">${i < ronda.length - 1 ? 'Siguiente' : 'Ver resultado'}</button>`;
    $('#es-sig').addEventListener('click', () => { i++; i < ronda.length ? muestra() : final(); });
    $('#es-sig').focus({ preventScroll: true });
  }

  function final() {
    const mem = lee();
    const quedan = new Set((mem[tema.id] || []).filter(id => !ronda.some(x => x.id === id)));
    falladas.forEach(x => quedan.add(x.id));
    mem[tema.id] = [...quedan]; guarda(mem);
    if (window.Telar) Telar.agrega({ t: 'escucha', n: ronda.length });
    const frase = pts >= 9 ? ['Münha kümey amuley tami mapuzugun. ¡Kiñe afafan tati!', 'Va muy bien tu mapuzugun. ¡Un afafan!']
      : pts >= 5 ? ['Feley, küme txipay. Petu müley mi pepikawal tüfachi zugü mew.', 'Bien, salió bien. Aún falta prepararse en este tema.']
        : ['Fotxü anay', '¡Pucha! Escucha otra ronda: el oído se entrena de a poco.'];
    if (window.Personaje && ronda.length === POR_RONDA) Personaje.puntaje(pts);
    juego.innerHTML = '<div class="pr-tarea entra es-final">' +
      `<p class="pr-tipo">Ronda terminada</p><h2 class="pr-pide" tabindex="-1">${esc(tema.titulo)}</h2>` +
      `<div class="puntaje"><span lang="arn">${NUM[pts] || pts}</span><small>${pts} de ${ronda.length}</small></div>` +
      `<p class="frase mz" lang="arn">${frase[0]}</p><p class="es">${frase[1]}</p>` +
      (falladas.length ? `<h3>Para escuchar otra vez</h3><ul class="es-repaso">${falladas.map(x =>
        `<li><button type="button" class="oir" data-a="${esc(x.a)}" aria-label="Escuchar: ${esc(x.mz)}"></button> <b class="mz" lang="arn">${esc(x.mz)}</b> <span class="es">${esc(x.es)}</span></li>`).join('')}</ul>` +
        '<p class="pr-nota">Estos vuelven al comienzo de tu próxima ronda de este tema.</p>' : '') +
      '<p class="pr-nota">Cada ronda suma una corrida a tu telar en Práctica.</p>' +
      (window.Telar ? `<p class="pr-racha"><b>${esc(Telar.textoRacha())}</b></p><div class="meta-hueco"></div>` : '') +
      '<div class="pr-acciones pr-dos"><button type="button" class="btn grande" id="es-otra">Ka kiñe<small>Otra ronda</small></button>' +
      '<button type="button" class="btn sec grande" id="es-temas-btn">Otro tema</button></div></div>';
    if (window.Telar) Telar.avisa($('.meta-hueco', juego), false);
    $$('.es-repaso .oir', juego).forEach(b => b.addEventListener('click', () => {
      $$('.oir.suena', juego).forEach(o => o.classList.remove('suena'));
      voz.pause(); voz.src = 'audios/' + b.dataset.a; voz.playbackRate = 1; b.classList.add('suena');
      voz.onended = voz.onerror = () => b.classList.remove('suena'); voz.play().catch(() => b.classList.remove('suena'));
    }));
    $('#es-otra').addEventListener('click', () => { if (window.Personaje) Personaje.di('ka-kine'); empieza(tema); });
    $('#es-temas-btn').addEventListener('click', sale);
    $('.pr-pide', juego).focus({ preventScroll: true });
  }

  function sale() {
    voz.pause();
    document.body.classList.remove('en-sesion');
    juego.hidden = true; juego.innerHTML = ''; $('#es-inicio').hidden = false;
    pintaTemas(); scrollTo(0, 0);
  }
})();
