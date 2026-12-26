/* Wiñokintun mapuzugun mew · portada: los materiales, tu avance en Básico 1 y el saludo con audio */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const { hechas, empezo, ahora } = Ruta.faja($('#faja'));

  const boton = $('#primera');
  if (!ahora) {
    boton.href = 'estudio.html'; boton.textContent = 'Repasar las sesiones';
    $('#pt-cuenta').textContent = '¡Kümey! Completaste las 15 sesiones de Básico 1.';
  } else if (empezo) {
    const paso = ahora.p.indexOf(0) + 1;
    boton.href = Ruta.href(ahora.n, paso > 1 ? paso : 0);
    const seguir = $('#seguir');
    seguir.href = boton.href; seguir.textContent = `Seguir en la sesión ${ahora.n}`; seguir.hidden = false;
    boton.textContent = (ahora.c ? 'Seguir la sesión ' : 'Empezar la sesión ') + ahora.n;
    $('#pt-cuenta').textContent = `Llevas ${hechas} de 15 sesiones. Te toca la ${ahora.n}: ${ahora.t}`.replace(/([^?!.])$/, '$1.');
  }

  /* Un saludo para escuchar antes de empezar */
  const voz = new Audio();
  document.querySelectorAll('.pt-charla .oir').forEach(b => b.addEventListener('click', () => {
    const sonaba = b.classList.contains('suena');
    voz.pause(); document.querySelectorAll('.oir.suena').forEach(o => o.classList.remove('suena'));
    if (sonaba) return;
    const fin = () => b.classList.remove('suena');
    voz.src = 'audios/' + b.dataset.a; voz.onended = voz.onerror = fin;
    b.classList.add('suena'); voz.play().catch(fin);
  }));
})();
