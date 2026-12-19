/* Kimeltun mapuzugun · Tu telar
   Cada sesión de práctica completada agrega una corrida al telar. Se guarda solo en este
   navegador (localStorage). Lo tejido no se pierde.
   Metas dentro de la web: días seguidos de práctica (racha) y actividades terminadas. Si la racha
   se corta no se castiga: queda la mejor racha y la siguiente empieza de nuevo.
   Las corridas se arman únicamente con los motivos que ya tenía el sitio (rombo y cruz
   escalonada de la franja ñimin) y con listas lisas. No se dibujó ningún símbolo nuevo. */
window.Telar = (function () {
  'use strict';
  const CLAVE = 'km-telar';
  const C = { azul: '#0A2D8F', rojo: '#B3262E', negro: '#16192B', blanco: '#FFFFFF', amarillo: '#F2B705', hilo: '#C9CFE0' };
  /* Piezas de la franja ñimin (mismas coordenadas que el dibujo original) */
  const ANILLO = 'M186 37 142 37 141 79 98 79 98 139 59 140 59 258 98 259 98 319 141 319 142 361 274 361 275 319 319 319 319 259 358 258 358 140 319 139 319 79 275 79 274 37Z';
  const HUECO = 'M187 83 230 83 231 120 275 121 276 162 320 163 320 235 276 236 275 277 231 278 230 315 187 315 185 278 141 277 141 236 97 235 97 163 141 162 141 121 185 120Z';
  const CRUZ = 'M187 145 187 181 143 182 142 208 185 208 187 210 187 245 230 245 230 209 274 208 274 182 231 182 230 145Z';
  /* [color del dibujo, color del fondo] */
  const COLORES = [['azul', 'blanco'], ['blanco', 'azul'], ['rojo', 'blanco'], ['negro', 'blanco'], ['blanco', 'rojo'], ['blanco', 'negro']];
  const MOTIVOS = ['rombo', 'lista', 'cruz', 'rombo', 'lista2', 'cruz'];
  const ANCHO = 1000, ALTO = 100;

  const lee = () => { try { const v = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const guarda = f => { try { localStorage.setItem(CLAVE, JSON.stringify(f)); } catch (e) {} };

  /* Fecha local (no UTC): una práctica a las 22:00 en Chile cuenta para ese día */
  const dia = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const num = f => Math.round(Date.parse(f + 'T12:00:00Z') / 864e5);

  /* Agrega una corrida. dato: { n: tareas, t: 'sesion' | 'escucha' … } */
  function agrega(dato) {
    const f = lee();
    f.push(Object.assign({ f: dia() }, dato || {}));
    guarda(f);
    return f.length;
  }

  /* Racha: días seguidos con al menos una actividad terminada.
     actual cuenta hasta hoy, o hasta ayer si hoy todavía no hay práctica (hoy = false). */
  function racha() {
    const dias = [...new Set(lee().map(x => x.f).filter(Boolean))].map(num).sort((a, b) => a - b);
    let mejor = 0, corrida = 0, prev = null;
    dias.forEach(d => { corrida = prev !== null && d === prev + 1 ? corrida + 1 : 1; mejor = Math.max(mejor, corrida); prev = d; });
    const h = num(dia()), ult = dias[dias.length - 1];
    const actual = ult === h || ult === h - 1 ? corrida : 0;
    return { actual, mejor, hoy: ult === h, dias: dias.length };
  }

  /* Metas dentro de la web. Una meta cumplida queda cumplida aunque la racha se corte. */
  const METAS = [
    { id: 'a1', t: 'Primera actividad terminada', ok: (r, n) => n >= 1 },
    { id: 'r2', t: '2 días seguidos', ok: r => r.mejor >= 2 },
    { id: 'r3', t: '3 días seguidos', ok: r => r.mejor >= 3 },
    { id: 'r5', t: '5 días seguidos', ok: r => r.mejor >= 5 },
    { id: 'r7', t: '7 días seguidos', ok: r => r.mejor >= 7 },
    { id: 'a10', t: '10 actividades terminadas', ok: (r, n) => n >= 10 },
    { id: 'r14', t: '14 días seguidos', ok: r => r.mejor >= 14 },
    { id: 'a30', t: '30 actividades terminadas', ok: (r, n) => n >= 30 }
  ];
  const AVISADAS = 'km-metas';
  function metas() {
    const r = racha(), n = lee().length;
    return METAS.map(m => ({ id: m.id, t: m.t, ok: !!m.ok(r, n) }));
  }
  /* Metas cumplidas que todavía no se anunciaron; quedan marcadas como anunciadas */
  function nuevas() {
    let vistas = [];
    try { vistas = JSON.parse(localStorage.getItem(AVISADAS)) || []; } catch (e) {}
    const hoy = metas().filter(m => m.ok && !vistas.includes(m.id));
    if (hoy.length) { try { localStorage.setItem(AVISADAS, JSON.stringify([...vistas, ...hoy.map(m => m.id)])); } catch (e) {} }
    return hoy;
  }
  /* Frase corta sobre la racha, sin reproches */
  function textoRacha() {
    const r = racha();
    if (!r.dias) return '';
    if (r.actual >= 2) return r.hoy ? `Llevas ${r.actual} días seguidos practicando.` : `Llevas ${r.actual} días seguidos. Practica hoy y suma el día ${r.actual + 1}.`;
    if (r.actual === 1) return r.hoy ? 'Hoy practicaste. Vuelve mañana y llevas 2 días seguidos.' : 'Ayer practicaste. Si practicas hoy, llevas 2 días seguidos.';
    return r.mejor >= 2 ? `Tu mejor racha: ${r.mejor} días seguidos. Hoy puedes empezar otra.` : 'Hoy puedes empezar una racha de días seguidos.';
  }
  /* Aviso de meta cumplida, para el final de una sesión o ronda */
  function avisa(el, voz = true) {
    const m = nuevas();
    if (!el || !m.length) return m;
    el.insertAdjacentHTML('beforeend', `<div class="meta-nueva" role="status"><p class="pr-tipo">Meta cumplida</p>` +
      m.map(x => `<p class="meta-nueva-t"><span aria-hidden="true">◆</span> ${x.t}</p>`).join('') + '</div>');
    if (voz && window.Personaje) try { Personaje.di('muy-bien'); } catch (e) {}
    return m;
  }
  /* Lista de metas con su estado */
  function pintaMetas(el) {
    if (!el) return;
    el.innerHTML = `<ul class="metas">${metas().map(m => `<li class="${m.ok ? 'hecha' : ''}"><span class="meta-rombo" aria-hidden="true">${m.ok ? '◆' : '◇'}</span>${m.t}<span class="solo-lector">${m.ok ? ': cumplida' : ': pendiente'}</span></li>`).join('')}</ul>`;
  }

  let serie = 0;
  function corrida(i, y) {
    const [fg, bg] = COLORES[i % COLORES.length].map(k => C[k]);
    const m = MOTIVOS[i % MOTIVOS.length], id = 'tl' + (++serie);
    let s = `<g transform="translate(0 ${y})"><rect width="${ANCHO}" height="${ALTO}" fill="${bg}"/>`;
    if (m === 'rombo' || m === 'cruz') {
      /* Una pieza por baldosa, centrada; bordes lisos arriba y abajo */
      const esc = m === 'rombo' ? 76 / 324 : 70 / 244;
      const paso = m === 'rombo' ? 100 : 80;
      const dx = m === 'rombo' ? (paso - 299 * esc) / 2 - 59 * esc : (paso - 235 * esc) / 2 - 91 * esc;
      const dy = m === 'rombo' ? 12 - 37 * esc : 15 - 77 * esc;
      const d = m === 'rombo' ? ANILLO + HUECO + CRUZ : HUECO + CRUZ;
      s += `<defs><pattern id="${id}" width="${paso}" height="${ALTO}" patternUnits="userSpaceOnUse">` +
        `<path transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)}) scale(${esc.toFixed(4)})" fill="${fg}" fill-rule="evenodd" d="${d}"/></pattern></defs>` +
        `<rect width="${ANCHO}" height="${ALTO}" fill="url(#${id})"/>` +
        `<rect width="${ANCHO}" height="5" fill="${fg}"/><rect y="${ALTO - 5}" width="${ANCHO}" height="5" fill="${fg}"/>`;
    } else {
      /* Listas lisas */
      const l = m === 'lista' ? [[14, 14], [40, 20], [72, 14]] : [[10, 8], [26, 8], [44, 12], [66, 8], [82, 8]];
      s += l.map(([a, h]) => `<rect y="${a}" width="${ANCHO}" height="${h}" fill="${fg}"/>`).join('');
    }
    /* Un hilo amarillo cada cinco corridas: poco amarillo */
    if (i % 5 === 4) s += `<rect y="${ALTO / 2 - 2}" width="${ANCHO}" height="4" fill="${C.amarillo}"/>`;
    return s + '</g>';
  }

  /* SVG del telar. La primera corrida queda abajo y el tejido sube, como en el witxal.
     opciones: { ultimas: cuántas corridas mostrar (0 = todas), minimo: espacios de urdimbre a la vista } */
  function svg(filas, opciones) {
    const o = Object.assign({ ultimas: 0, minimo: 6 }, opciones);
    const n = filas.length, desde = o.ultimas && n > o.ultimas ? n - o.ultimas : 0;
    const visibles = n - desde, espacios = Math.max(o.minimo, visibles + (o.ultimas ? 0 : 1));
    const alto = espacios * ALTO;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${alto}" width="${ANCHO}" height="${alto}" preserveAspectRatio="xMidYMid meet">` +
      `<rect width="${ANCHO}" height="${alto}" fill="${C.blanco}"/>`;
    /* Urdimbre: los hilos que esperan */
    for (let x = 10; x < ANCHO; x += 20) s += `<rect x="${x - 1}" width="2" height="${alto}" fill="${C.hilo}"/>`;
    for (let k = 0; k < visibles; k++) s += corrida(desde + k, alto - (k + 1) * ALTO);
    return s + '</svg>';
  }

  /* Pinta el telar dentro de un elemento, con texto alternativo */
  function pinta(el, opciones) {
    if (!el) return;
    const f = lee(), n = f.length;
    el.innerHTML = svg(f, opciones);
    const dib = el.firstElementChild;
    dib.removeAttribute('width'); dib.removeAttribute('height');
    dib.setAttribute('role', 'img');
    dib.setAttribute('aria-label', n ? `Tu telar: ${n} ${n === 1 ? 'corrida tejida' : 'corridas tejidas'}.` : 'Tu telar: la urdimbre está lista y aún no tiene corridas.');
    return n;
  }

  /* Descarga el telar completo como imagen PNG */
  function descarga(nombre) {
    const f = lee(), fuente = svg(f, { ultimas: 0, minimo: 3 });
    const alto = Math.max(3, f.length + 1) * ALTO;
    return new Promise((ok, mal) => {
      const img = new Image();
      img.onload = () => {
        const lienzo = document.createElement('canvas');
        lienzo.width = ANCHO; lienzo.height = alto;
        lienzo.getContext('2d').drawImage(img, 0, 0, ANCHO, alto);
        lienzo.toBlob(b => {
          if (!b) return mal(new Error('sin imagen'));
          const a = document.createElement('a');
          a.href = URL.createObjectURL(b); a.download = nombre || 'mi-telar.png';
          document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 2000);
          ok();
        }, 'image/png');
      };
      img.onerror = mal;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fuente);
    });
  }

  return { filas: lee, agrega, svg, pinta, descarga, racha, metas, nuevas, avisa, textoRacha, pintaMetas };
})();
