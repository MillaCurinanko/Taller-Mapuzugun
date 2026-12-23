/* Kimeltun mapuzugun · portada: «Sigue donde quedaste», telar en miniatura */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const lee = (k, d) => (window.KM ? KM.lee(k, d) : d);

  /* Progreso de sesiones del plan Básico 1; el material antiguo no altera esta ruta. */
  const mem = lee('km-b1', {});
  const guias = [{n:1,t:'Chalin',ses:[1,2,3,4]}, {n:2,t:'Iney am ta iñche',ses:[5,6,7,8]},
    {n:3,t:'Tañi pu che',ses:[9,10,11,12]}, {n:4,t:'Witxan',ses:[13,14,15]}];
  const sesiones = ["El oído primero", "A quién saludo", "¿Chumleymi?", "Un chalin completo", "La rueda de nombres", "Edad y tuwün", "Origen y lugar de residencia", "Mi presentación", "Tañi pu che", "Preguntar por alguien", "Amistades y vínculos", "Presentar a otra persona", "Witxan", "Nütxam", "El encuentro de cierre"];
  let hechas = 0, proxima = null;
  guias.forEach(g => g.ses.forEach(n => {
    const h = mem['g'+g.n]?.ses?.[n];
    if (Array.isArray(h)) hechas++;
    else if (!proxima) proxima = {g,n};
  }));
  if (proxima) {
    const {g,n} = proxima;
    $('#sigue').href = 'b1-guia-'+g.n+'.html#t-ruta';
    $('#sigue-titulo').textContent = 'Unidad '+g.n+' · '+g.t;
    $('#sigue-seccion').textContent = 'Sesión '+n+' · '+sesiones[n-1]+'.';
    $('#sigue-ir').textContent = hechas ? 'Continuar ›' : 'Comenzar ›';
  } else {
    $('#sigue').href = 'estudio.html';
    $('#sigue-titulo').textContent = '¡Completaste las 15 sesiones!';
    $('#sigue-seccion').textContent = 'Repasa la unidad que prefieras o vuelve a conversar.';
    $('#sigue-ir').textContent = 'Ver ruta ›';
  }
  $('#sigue-barra').querySelector('i').style.width = hechas/sesiones.length*100+'%';
  $('#sigue-barra').setAttribute('aria-hidden','false');
  $('#sigue-barra').setAttribute('role','progressbar');
  $('#sigue-barra').setAttribute('aria-label','Sesiones disponibles completadas');
  $('#sigue-barra').setAttribute('aria-valuemax',String(sesiones.length));
  $('#sigue-barra').setAttribute('aria-valuenow',String(hechas));
  $('#sigue-barra').setAttribute('aria-valuemin','0');

  $('#avance').hidden = !hechas;
  if (hechas) {
    $('#primera').href = $('#sigue').href;
    $('#primera').textContent = proxima ? 'Continuar la sesión ' + proxima.n + '' : 'Volver a las unidades';
    $('#sigue-ir').textContent = hechas + ' de ' + sesiones.length + ' sesiones completadas';
  }

  /* Tu telar en miniatura: las últimas corridas */
  if (window.Telar) {
    const n = Telar.pinta($('#telar-mini'), { ultimas: 4, minimo: 4 });
    if (n) $('#avance').hidden = false;
    if (n) $('#telar-texto').textContent = (n === 1 ? 'Llevas 1 corrida tejida.' : `Llevas ${n} corridas tejidas.`) + ' ' + Telar.textoRacha();
  }
})();
