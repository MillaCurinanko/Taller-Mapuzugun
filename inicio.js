/* Kimeltun mapuzugun · portada: «Sigue donde quedaste», telar en miniatura y video al tocar */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const lee = (k, d) => (window.KM ? KM.lee(k, d) : d);

  /* Progreso de sesiones del plan Básico 1; el material antiguo no altera esta ruta. */
  const mem = lee('km-b1', {});
  const guias = [{n:1,t:'Chalin',ses:[1,2,3,4]}, {n:2,t:'Iney am ta iñche',ses:[5,6,7,8]}];
  const sesiones = ['Cómo suena el mapuzugun','Saludos','Cómo estás','Negar, agradecer y despedirte','Nombres y números','Edad y tuwün','Dónde vivo y mis mayores','Presentación completa'];
  let hechas = 0, proxima = null;
  guias.forEach(g => g.ses.forEach(n => {
    const h = mem['g'+g.n]?.ses?.[n];
    if (Array.isArray(h)) hechas++;
    else if (!proxima) proxima = {g,n};
  }));
  if (proxima) {
    const {g,n} = proxima;
    $('#sigue').href = 'b1-guia-'+g.n+'.html#t-ruta';
    $('#sigue-titulo').textContent = 'Guía '+g.n+' · '+g.t;
    $('#sigue-seccion').textContent = 'Sesión '+n+' · '+sesiones[n-1]+'.';
    $('#sigue-ir').textContent = hechas ? 'Continuar ›' : 'Comenzar ›';
  } else {
    $('#sigue').href = 'basico.html';
    $('#sigue-titulo').textContent = '¡Completaste las 8 sesiones disponibles!';
    $('#sigue-seccion').textContent = 'Guías 3 y 4 en preparación. Repasa lo aprendido.';
    $('#sigue-ir').textContent = 'Ver ruta ›';
  }
  $('#sigue-barra').querySelector('i').style.width = hechas/8*100+'%';
  $('#sigue-barra').setAttribute('aria-hidden','false');
  $('#sigue-barra').setAttribute('role','progressbar');
  $('#sigue-barra').setAttribute('aria-label','Sesiones disponibles completadas');
  $('#sigue-barra').setAttribute('aria-valuemax','8');
  $('#sigue-barra').setAttribute('aria-valuenow',String(hechas));
  $('#sigue-barra').setAttribute('aria-valuemin','0');

  /* Tu telar en miniatura: las últimas corridas */
  if (window.Telar) {
    const n = Telar.pinta($('#telar-mini'), { ultimas: 4, minimo: 4 });
    if (n) $('#telar-texto').textContent = (n === 1 ? 'Llevas 1 corrida tejida.' : `Llevas ${n} corridas tejidas.`) + ' ' + Telar.textoRacha();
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
