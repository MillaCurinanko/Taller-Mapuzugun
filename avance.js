/* Wiñokintun mapuzugun mew · La ruta y el avance
   Un solo lugar para las unidades, las sesiones y lo que cada persona lleva hecho.
   Cada sesión tiene cuatro pasos y se dibuja como una figura que se teje un cuarto por paso.
   El avance vive en localStorage (km-b1), en este navegador: g<unidad>.pasos[<sesión>] = [0|1, 0|1, 0|1, 0|1].
   Las sesiones completadas antes de los cuatro pasos (g<unidad>.ses) cuentan como completas.
   La figura es el rombo escalonado de la franja ñimin que ya usaba el sitio (símbolo #rombo de marco.js). */
window.Ruta = (function () {
  'use strict';
  const PASOS = [
    ['Escucha', 'Oye la conversación antes de leerla.'],
    ['Fíjate', 'Mira cómo se arman las frases.'],
    ['Ejercita', 'Recuerda, elige y arma.'],
    ['Dilo', 'Toma un papel y habla.']
  ];
  /* La sesión 1 presenta las letras antes de la primera conversación */
  const PASOS_DE = { 1: [['Sonidos', 'Conoce cuatro sonidos distintos.'], ['Escucha', 'Oye una conversación y responde.'], PASOS[2], PASOS[3]] };
  const pasosDe = k => PASOS_DE[k] || PASOS;
  const UNIDADES = [
    { n: 1, t: 'Chalin', es: 'Saludar', d: 'Saluda, pregunta cómo está la otra persona y despídete.', s: [
      ['El oído primero', 'Reconoce cuatro sonidos y aprende a pedir ayuda.'],
      ['A quién saludo', 'Elige el saludo según a quién te diriges.'],
      ['¿Chumleymi?', 'Pregunta cómo está alguien y responde según lo que escuchaste.', 1],
      ['Un chalin completo', 'Reconoce la negación en el indicativo y cierra el saludo.']] },
    { n: 2, t: 'Iney am ta iñche', es: 'Quién soy', d: 'Preséntate y cuenta de dónde eres y dónde vives.', s: [
      ['La rueda de nombres', 'Pregunta un nombre y distingue quién se presenta.'],
      ['Edad y tuwün', 'Habla del origen territorial y entiende cómo se expresa la edad.'],
      ['Origen y lugar de residencia', 'Distingue el lugar donde vives de tu origen territorial.'],
      ['Mi presentación', 'Elige qué contar y enlaza las partes de una presentación.']] },
    { n: 3, t: 'Tañi pu che', es: 'Mi gente', d: 'Habla de tus vínculos y presenta a otra persona.', s: [
      ['Tañi pu che', 'Distingue «mi» y «tu» según quién habla.', 1],
      ['Preguntar por alguien', 'Pregunta por alguien y responde desde tu lugar en la conversación.'],
      ['Amistades y vínculos', 'Usa pu para referirte a varias personas.'],
      ['Presentar a otra persona', 'Presenta a una persona por su vínculo y su nombre.']] },
    { n: 4, t: 'Witxan', es: 'La visita', d: 'Recibe a una visita, conversa y agradece.', s: [
      ['Witxan', 'Recibe a una visita y responde a una invitación.', 1],
      ['Nütxam', 'Distingue una pregunta sobre alguien de una invitación a compartir.', 1],
      ['El encuentro de cierre', 'Combina lo aprendido y toma decisiones al escuchar.']] }
  ];
  let n = 0;
  const SESIONES = UNIDADES.flatMap(u => u.s.map(([t, meta, arn]) => ({ n: ++n, g: u.n, t, meta, arn: !!arn })));

  const CLAVE = 'km-b1';
  const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } };
  const guarda = m => { try { localStorage.setItem(CLAVE, JSON.stringify(m)); } catch (e) {} };
  const de = k => SESIONES[k - 1];

  function pasos(k, m = lee()) {
    const g = m['g' + de(k).g] || {}, p = (g.pasos || {})[k];
    if (Array.isArray(p)) return p.slice(0, 4);
    return Array.isArray((g.ses || {})[k]) ? [1, 1, 1, 1] : [0, 0, 0, 0];
  }
  /* Deja escrito el estado de la sesión al abrirla, para que terminar solo los ejercicios no la dé por completa */
  function abre(k) {
    const m = lee(), g = m['g' + de(k).g] = m['g' + de(k).g] || {};
    g.pasos = g.pasos || {};
    if (!Array.isArray(g.pasos[k])) { g.pasos[k] = pasos(k, m); guarda(m); }
    return g.pasos[k].slice();
  }
  function marca(k, paso) {
    abre(k);
    const m = lee(), p = m['g' + de(k).g].pasos[k];
    p[paso] = 1; guarda(m);
    return p.slice();
  }
  /* Foto completa: hechas, la que toca ahora y el estado de cada una */
  function foto() {
    const m = lee();
    const lista = SESIONES.map(s => { const p = pasos(s.n, m), c = p.filter(Boolean).length; return Object.assign({ p, c, hecha: c === 4 }, s); });
    /* «Aquí estás» es la primera sin terminar después de la última empezada; si no hay, la primera pendiente */
    const ult = lista.reduce((u, s) => (s.c ? s.n : u), 0);
    const ahora = lista.find(s => !s.hecha && s.n >= ult) || lista.find(s => !s.hecha) || null;
    return { lista, hechas: lista.filter(s => s.hecha).length, empezo: lista.some(s => s.c), ahora };
  }

  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const href = (k, paso) => 'sesion.html#' + k + (paso ? '-' + paso : '');
  const lang = s => s.arn ? ' lang="arn"' : '';
  function figura(parte, ahora) {
    const u = '<use href="#rombo"/>';
    return `<span class="figura${ahora ? ' ahora' : ''}" style="--p:${parte}" aria-hidden="true"><svg viewBox="0 0 311 336">${u}</svg><svg class="tejida" viewBox="0 0 311 336">${u}</svg></span>`;
  }
  const dice = (s, ahora) => s.hecha ? 'completa' : ahora ? (s.c ? `vas en el paso ${s.p.indexOf(0) + 1} de 4` : 'aquí estás') : s.c ? `${s.c} de 4 pasos` : 'por hacer';

  /* La faja de 15 figuras, agrupadas por unidad (portada y Estudio) */
  function faja(el) {
    const f = foto();
    el.innerHTML = UNIDADES.map(u => {
      const ss = f.lista.filter(s => s.g === u.n), h = ss.filter(s => s.hecha).length;
      return `<li><a class="fj-unidad" href="estudio.html#unidad-${u.n}"><span class="fj-n">Unidad ${u.n}</span><b lang="arn">${u.t}</b><small>${u.es}</small></a>` +
        `<ol aria-label="Sesiones de la unidad ${u.n}, ${h} de ${ss.length} completas">` + ss.map(s => {
          const a = f.ahora && f.ahora.n === s.n;
          return `<li><a href="${href(s.n)}" title="Sesión ${s.n} · ${esc(s.t)}" aria-label="Sesión ${s.n}, ${esc(s.t)}, ${dice(s, a)}"${a ? ' aria-current="step"' : ''}>${figura(s.c / 4, a)}<i>${s.n}</i></a></li>`;
        }).join('') + '</ol></li>';
    }).join('');
    return f;
  }

  /* El camino de una unidad: una fila por sesión y un solo botón, en la que toca ahora */
  function camino(el, unidad) {
    const f = foto();
    el.innerHTML = f.lista.filter(s => s.g === unidad).map(s => {
      const a = f.ahora && f.ahora.n === s.n;
      const sig = s.p.indexOf(0) + 1;
      return `<li class="${a ? 'es-ahora' : s.hecha ? 'es-hecha' : ''}">${figura(s.c / 4, a)}<div>` +
        `<p class="cm-n">Sesión ${s.n}${a ? '<b>Aquí estás</b>' : s.hecha ? '<b>Completa</b>' : s.c ? `<b>${s.c} de 4 pasos</b>` : ''}</p>` +
        `<h3${lang(s)}><a href="${href(s.n)}">${esc(s.t)}</a></h3><p>${esc(s.meta)}</p>` +
        (a ? `<ol class="cm-pasos">${pasosDe(s.n).map(([t], k) => `<li class="${s.p[k] ? 'si' : k + 1 === sig ? 'va' : ''}">${t}</li>`).join('')}</ol>` +
          `<a class="btn" href="${href(s.n, sig > 1 ? sig : 0)}">${s.c ? `Seguir en «${pasosDe(s.n)[sig - 1][0]}»` : `Empezar la sesión ${s.n}`}</a>` : '') + '</div></li>';
    }).join('');
    return f;
  }

  return { PASOS, pasosDe, UNIDADES, SESIONES, pasos, abre, marca, foto, figura, faja, camino, href };
})();
