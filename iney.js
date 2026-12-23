(() => {
  const boton = document.getElementById('traduccion');
  const texto = document.getElementById('chalin');
  boton.hidden = false;
  boton.addEventListener('click', () => {
    const oculto = texto.classList.toggle('sin-es');
    boton.setAttribute('aria-expanded', String(!oculto));
    boton.textContent = oculto ? 'Mostrar español' : 'Ocultar español';
  });
})();
