/* Iney ta iñche · fotos que van pasando y presentación con traducción al tocar */
(function () {
  /* ---------- Carrusel ---------- */
  const c = document.getElementById('carrusel');
  if (c) {
    const laminas = [...c.querySelectorAll('.lamina')];
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pausa = c.querySelector('[data-c="pausa"]');
    let i = 0, reloj = null, detenido = quieto;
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
      pausa.setAttribute('aria-label', detenido ? 'Seguir pasando las fotos' : 'Detener las fotos');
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

  /* ---------- Presentación ---------- */
  const lista = document.getElementById('chalin');
  const todo = document.getElementById('ver-todo');
  const def = document.getElementById('pal-def');
  if (!lista) return;
  const frases = [...lista.querySelectorAll('li')];
  frases.forEach(li => {
    li.tabIndex = 0; li.setAttribute('role', 'button'); li.setAttribute('aria-expanded', 'false');
    const abre = () => { const si = li.classList.toggle('abierta'); li.setAttribute('aria-expanded', si); };
    li.addEventListener('click', e => { if (!e.target.closest('.pal, .pal-def')) abre(); });
    li.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === li) { e.preventDefault(); abre(); } });
  });
  todo.addEventListener('click', () => {
    const si = todo.getAttribute('aria-pressed') !== 'true';
    todo.setAttribute('aria-pressed', si); todo.textContent = si ? 'Ocultar el español' : 'Ver todo en español';
    frases.forEach(li => { li.classList.toggle('abierta', si); li.setAttribute('aria-expanded', si); });
  });
  lista.addEventListener('click', e => {
    const p = e.target.closest('.pal'); if (!p) return;
    lista.querySelectorAll('.pal.marcada').forEach(o => o !== p && o.classList.remove('marcada'));
    const si = p.classList.toggle('marcada');
    def.hidden = !si; def.textContent = si ? p.dataset.def : '';
    if (si) p.closest('li').appendChild(def); else lista.after(def);
  });
})();
