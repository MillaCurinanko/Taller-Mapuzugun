/* Kimeltun mapuzugun · portada: «Sigue donde quedaste», telar en miniatura y video al tocar */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const lee = (k, d) => (window.KM ? KM.lee(k, d) : d);

  /* Sigue donde quedaste (lo anota marco.js mientras lees una guía) */
  const s = lee('km-sigue', null);
  /* Las guías de antes (guia-1.html y siguientes) se reorganizaron por módulos: si lo último
     leído fue una de ellas, la tarjeta vuelve a ofrecer la Guía 1 nueva */
  if (s && s.href && !/^guia-[1-4]\.html/.test(s.href)) {
    $('#sigue').href = s.href;
    $('#sigue-titulo').textContent = s.guia;
    $('#sigue-seccion').textContent = s.seccion;
    $('#sigue-barra').style.width = (s.pct || 0) + '%';
    $('#sigue-ir').textContent = 'Continuar ›';
  } else if (window.KM) {
    /* Sin lectura guardada: la guía en curso de la ruta */
    const g = KM.enCurso();
    $('#sigue').href = g.href; $('#sigue-titulo').textContent = g.n; $('#sigue-seccion').textContent = `${g.mod} · ${g.ses}`;
  }
  /* El estado de cada guía (sin empezar, en curso, lista) lo pinta marco.js */

  /* Tu telar en miniatura: las últimas corridas */
  if (window.Telar) {
    const n = Telar.pinta($('#telar-mini'), { ultimas: 4, minimo: 4 });
    if (n) $('#telar-texto').textContent = n === 1 ? 'Llevas 1 corrida tejida.' : `Llevas ${n} corridas tejidas.`;
  }

  /* Video de YouTube: solo se carga cuando la persona lo toca */
  document.addEventListener('click', e => {
    const b = e.target.closest('.video-lite'); if (!b) return;
    if (!navigator.onLine) { b.querySelector('small').textContent = 'Ahora no hay conexión. Vuelve a intentarlo cuando tengas internet.'; return; }
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0';
    f.title = b.dataset.titulo || 'Video';
    f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    b.replaceWith(f);
  });
})();
