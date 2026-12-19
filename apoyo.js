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
    if (G) guia(G);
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
  let G = null, modo = null, ronda = [], i = 0, pts = 0, falladas = [];
  const inicio = () => $('#ap-inicio'), juego = () => $('#ap-juego');
  const sirve = x => x.a && !x.d;                       // ejercicios: solo con audio y sin ◇
  const MODOS = {
    escucha: { t: 'Escucha y elige', d: 'Oyes una frase y marcas qué significa.', pool: () => G.items.filter(sirve) },
    inversa: { t: 'Del español al mapuzugun', d: 'Lees la frase en español y eliges cómo se dice.', pool: () => G.items.filter(sirve) },
    armar: { t: 'Arma la palabra', d: 'Armas la palabra con fichas, o la frase en orden.', pool: () => G.armar },
    test: { t: 'Test de alternativas', d: 'Preguntas sobre lo que explica la guía.', pool: () => G.test },
    dictado: { t: 'Dictado', d: 'Oyes y escribes. Puedes escribir sin diéresis.', pool: () => G.items.filter(x => sirve(x) && x.mz.split(' ').length <= 5) },
  };

  function guia(g) {
    G = g;
    document.title = `Guía ${g.n} · ${g.titulo} · Mapuzugun básico`;
    $('#ap-titulo').innerHTML = `Guía ${g.n} · <span lang="arn">${esc(g.titulo)}</span><small>${esc(g.modulo)} · ${esc(g.sesiones)}. ${esc(g.sub)}</small>`;
    $('#ap-pdf').innerHTML = `<a class="btn" href="${esc(g.pdf.color)}" download>Descargar la guía a color</a><a class="btn sec" href="${esc(g.pdf.byn)}" download>Blanco y negro</a>`;
    $('#ap-partes').innerHTML = g.partes.map(p => `<li><b>${p.p}.</b> ${esc(p.t)} <small>${esc(p.s)}</small></li>`).join('');
    pintaModos();
    pintaDic();
    $('#ap-web').innerHTML = g.web.map(w => `<li><a class="guia-fila" href="${esc(w.href)}" style="--c:var(--kallfu)"><span class="num" aria-hidden="true">+</span><span><b>${esc(w.t)}</b><small>${esc(w.s)}</small></span><span class="avance"></span></a></li>`).join('');
  }

  function pintaModos() {
    const mem = (lee()['g' + G.n]) || {};
    $('#ap-modos').innerHTML = Object.entries(MODOS).map(([k, m], j) => {
      const n = m.pool().length, ult = mem[k];
      return `<button type="button" class="es-tema" data-m="${k}" style="--c:var(${['--inche', '--eymi', '--fey', '--kallfu', '--ocre'][j]})"${n < 4 ? ' disabled' : ''}>` +
        `<b>${m.t}</b><span>${m.d} · ${Math.min(POR_RONDA, n)} por ronda</span>` + (ult ? `<small>Última ronda: ${ult[0]} de ${ult[1]}</small>` : '') + '</button>';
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
    $('#ap-dic-nota').innerHTML = '<span class="diamante">◇</span> Forma armada por regla, sin fuente escrita en el banco: <b>verificar con hablante</b>. No entra en los ejercicios.' +
      (sin ? ` · ${sin} frases todavía no tienen audio: están en el guion de grabación de esta guía.` : '');
    activaOir($('#ap-dic'));
  }

  function empieza(m) {
    modo = m; i = 0; pts = 0; falladas = [];
    ronda = mezcla(MODOS[m].pool()).slice(0, POR_RONDA);
    document.body.classList.add('en-sesion');
    inicio().hidden = true; juego().hidden = false;
    muestra(); scrollTo(0, 0);
  }

  function distractores(x, campo) {
    const choca = (a, b) => a === b || (a.a && a.a === b.a) || (a.g && a.g === b.g) || parecidos(a[campo], b[campo]) || parecidos(a.es, b.es);
    const otros = [];
    for (const y of mezcla(MODOS.escucha.pool())) {
      if (!choca(x, y) && otros.every(z => !choca(z, y))) otros.push(y);
      if (otros.length === 3) break;
    }
    return mezcla([x].concat(otros));
  }

  function cabeza() {
    return `<div class="pr-cab"><p class="pr-cuenta">${esc(MODOS[modo].t)} · ${i + 1} de ${ronda.length}</p>` +
      '<button type="button" class="btn enlace" id="ap-salir">Salir</button>' +
      `<div class="pr-barra" role="progressbar" aria-label="Avance de la ronda" aria-valuemin="0" aria-valuemax="${ronda.length}" aria-valuenow="${i}"><i style="width:${100 * i / ronda.length}%"></i></div></div>`;
  }

  function muestra() {
    const x = ronda[i]; let cuerpo = '', pide = '';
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
    }
    juego().innerHTML = cabeza() + '<div class="pr-tarea entra">' + `<p class="pr-tipo">${esc(MODOS[modo].t)}</p><h2 class="pr-pide" tabindex="-1">${pide}</h2>` +
      cuerpo + '<div class="pr-fb" role="status" aria-live="polite"></div><div class="pr-acciones"></div></div>';
    $('#ap-salir').addEventListener('click', sale);
    if (modo === 'escucha' || modo === 'dictado') {
      $('#ap-oir').addEventListener('click', () => suena(x.a, $('#ap-oir')));
      $('#ap-lento').addEventListener('click', () => suena(x.a, $('#ap-oir'), true));
      suena(x.a, $('#ap-oir'));
    }
    $$('.pr-op', juego()).forEach(b => b.addEventListener('click', () => responde(b)));
    if (modo === 'dictado') $('#ap-dicta').addEventListener('submit', e => { e.preventDefault(); dicta(); });
    if (modo === 'armar') activaArmar(x);
    (modo === 'dictado' ? $('#ap-txt') : $('.pr-pide', juego())).focus({ preventScroll: true });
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

  function dicta() {
    const x = ronda[i], inp = $('#ap-txt'), dijo = inp.value.trim();
    if (!dijo) return;
    inp.disabled = true; $('#ap-dicta button').disabled = true;
    const bien = plano(dijo) === plano(x.mz), exacta = nucleo(dijo) === nucleo(x.mz);
    cierra(bien, `<b class="mz" lang="arn">${esc(x.mz)}</b> = ${esc(x.es)}` +
      (bien && !exacta ? '<br><small>Está bien. Fíjate en cómo se escribe con ü y ñ.</small>' : '') +
      (!bien ? `<br><small>Escribiste: <span lang="arn">${esc(dijo)}</span></small>` : ''), x);
  }

  function cierra(bien, html, x, aSonar) {
    if (bien) pts++; else falladas.push(x);
    if (window.Personaje) Personaje.di(bien ? 'bien' : 'mal');
    $('.pr-fb', juego()).innerHTML = `<p class="pr-res ${bien ? 'ok' : 'casi'}">${bien ? '¡Kümey!' : 'Welulay.'} ${html}</p>`;
    activaOir($('.pr-fb', juego()));
    if (aSonar && aSonar.a) setTimeout(() => suena(aSonar.a, $('.pr-fb .oir', juego())), 700);
    $('.pr-acciones', juego()).innerHTML = `<button type="button" class="btn grande" id="ap-sig">${i < ronda.length - 1 ? 'Siguiente' : 'Ver resultado'}</button>`;
    $('#ap-sig').addEventListener('click', () => { i++; i < ronda.length ? muestra() : final(); });
    $('#ap-sig').focus({ preventScroll: true });
  }

  function final() {
    const mem = lee(), k = 'g' + G.n; mem[k] = mem[k] || {}; mem[k][modo] = [pts, ronda.length]; guarda(mem);
    if (window.Telar) Telar.agrega({ t: 'escucha', n: ronda.length });
    if (window.Personaje) Personaje.puntaje(pts);
    const fr = pts >= ronda.length - 1 ? ['Münha kümey amuley tami mapuzugun. ¡Kiñe afafan tati!', 'Va muy bien tu mapuzugun. ¡Un afafan!']
      : pts >= ronda.length / 2 ? ['Feley, küme txipay. Petu müley mi pepikawal tüfachi zugü mew.', 'Bien, salió bien. Aún falta prepararse en este tema.']
        : ['Fotxü anay', '¡Pucha! Vuelve a la guía y prueba otra ronda: se aprende de a poco.'];
    const repaso = falladas.map(x => modo === 'test' ? `<li>${esc(x.p)} <b>${esc(x.o[0])}</b></li>`
      : modo === 'armar' ? `<li><b class="mz" lang="arn">${esc(x.orden || fichas(x).ok.join(''))}</b> <span class="es">${esc(x.es)}</span></li>`
        : `<li>${oir(x)} <b class="mz" lang="arn">${esc(x.mz)}</b> <span class="es">${esc(x.es)}</span></li>`).join('');
    juego().innerHTML = '<div class="pr-tarea entra es-final">' +
      `<p class="pr-tipo">Ronda terminada</p><h2 class="pr-pide" tabindex="-1">${esc(MODOS[modo].t)} · Guía ${G.n}</h2>` +
      `<div class="puntaje"><span lang="arn">${NUM[pts] || pts}</span><small>${pts} de ${ronda.length}</small></div>` +
      `<p class="frase mz" lang="arn">${fr[0]}</p><p class="es">${fr[1]}</p>` +
      (repaso ? `<h3>Para repasar</h3><ul class="es-repaso">${repaso}</ul>` : '') +
      '<p class="pr-nota">Cada ronda suma una corrida a tu telar en Práctica.</p>' +
      (window.Telar ? `<p class="pr-racha"><b>${esc(Telar.textoRacha())}</b></p><div class="meta-hueco"></div>` : '') +
      '<div class="pr-acciones pr-dos"><button type="button" class="btn grande" id="ap-otra">Ka kiñe<small>Otra ronda</small></button>' +
      '<button type="button" class="btn sec grande" id="ap-volver">Volver a la guía</button></div></div>';
    if (window.Telar) Telar.avisa($('.meta-hueco', juego()), false);
    activaOir(juego());
    $('#ap-otra').addEventListener('click', () => { if (window.Personaje) Personaje.di('ka-kine'); empieza(modo); });
    $('#ap-volver').addEventListener('click', sale);
    $('.pr-pide', juego()).focus({ preventScroll: true });
  }

  function sale() {
    voz.pause();
    document.body.classList.remove('en-sesion');
    juego().hidden = true; juego().innerHTML = ''; inicio().hidden = false;
    pintaModos(); scrollTo(0, 0);
  }
})();
