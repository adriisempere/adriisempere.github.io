(() => {
  const piezas = document.querySelectorAll('[data-p]');
  const pie = document.getElementById('pie-plano');
  const ayuda = pie.textContent;

  const marcar = (id) => {
    for (const el of piezas) el.classList.toggle('activa', el.dataset.p === id);
    pie.textContent = document.querySelector(`.edificio[data-p="${id}"]`)?.getAttribute('aria-label') ?? ayuda;
  };

  for (const el of piezas) {
    for (const tipo of ['pointerenter', 'focusin']) el.addEventListener(tipo, () => marcar(el.dataset.p));
    for (const tipo of ['pointerleave', 'focusout']) el.addEventListener(tipo, () => marcar(null));
  }

  // Al desplazarse se ilumina el edificio del proyecto en pantalla.
  const visor = new IntersectionObserver(
    (cambios) => {
      for (const { isIntersecting, target } of cambios) {
        if (isIntersecting) marcar(target.dataset.p);
        else if (target.classList.contains('activa')) marcar(null);
      }
    },
    { rootMargin: '-45% 0px -54% 0px' },
  );
  for (const ficha of document.querySelectorAll('.ficha')) visor.observe(ficha);

  const boton = document.getElementById('copiar');
  if (!navigator.clipboard) return;
  boton.hidden = false;
  boton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(boton.dataset.correo);
      boton.textContent = 'Dirección copiada';
    } catch {
      boton.textContent = 'No se pudo copiar';
    }
  });
})();
