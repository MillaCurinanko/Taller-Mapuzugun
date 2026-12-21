/* Iney ta iñche · fotos que van pasando y presentación con traducción al tocar */
(function () {
  /* ---------- Carrusel ---------- */
  const c = document.getElementById('carrusel');
  if (c) {
    const laminas = [...c.querySelectorAll('.lamina')];
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pausa = c.querySelector('[data-c="pausa"]');
    let i = 0, reloj = null, detenido = true;
    const carga = n => { const img = laminas[n % laminas.length].querySelector('img'); if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } };
    /* Cada foto lleva detrás su propia copia borrosa, para que las verticales no queden con bordes vacíos */
    laminas.forEach(l => { const img = l.querySelector('img'); l.style.setProperty('--f', `url("${img.src || img.dataset.src}")`); });
    const ve = n => {
      i = (n + laminas.length) % laminas.length;
      carga(i); carga(i + 1);
      laminas.forEach((l, k) => { l.classList.toggle('activa', k === i); l.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    };
    const anda = () => { clearInterval(reloj); if (!detenido) reloj = setInterval(() => ve(i + 1), 5500); };
    const marcaPausa = () => {
      pausa.textContent = detenido ? '▶' : '❚❚';
      pausa.setAttribute('aria-label', detenido ? 'Iniciar presentación de fotos' : 'Detener las fotos');
    };
    c.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      if (b.dataset.c === 'sig') ve(i + 1);
      else if (b.dataset.c === 'ant') ve(i - 1);
      else { detenido = !detenido; marcaPausa(); }
      anda();
    });
    /* Deslizar con el dedo */
    let x0 = null;
    c.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    c.addEventListener('touchend', e => {
      if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { ve(i + (dx < 0 ? 1 : -1)); anda(); }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(reloj); else anda(); });
    if (quieto) c.classList.add('quieto');
    ve(0); marcaPausa(); anda();
  }

})();
