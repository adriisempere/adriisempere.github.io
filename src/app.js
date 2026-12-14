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

  // Redactor de mensajes: solo rellena un enlace mailto.
  const redactor = document.getElementById('redactor');
  const texto = document.getElementById('mensaje');
  const enviar = document.getElementById('enviar');
  const { correo } = redactor.dataset;
  const motivo = () => redactor.querySelector('input:checked');
  const actualizar = () => {
    const { value, dataset } = motivo();
    const cuerpo = texto.value.trim().replace(/\n/g, '\r\n');
    texto.placeholder = dataset.guia;
    enviar.href = `mailto:${correo}?subject=${encodeURIComponent(value)}${cuerpo && `&body=${encodeURIComponent(cuerpo)}`}`;
  };
  redactor.addEventListener('input', actualizar);
  actualizar();
  redactor.hidden = false;

  for (const enlace of document.querySelectorAll('[data-motivo]')) {
    enlace.addEventListener('click', (evento) => {
      evento.preventDefault();
      redactor.querySelector(`input[value="${enlace.dataset.motivo}"]`).checked = true;
      actualizar();
      redactor.scrollIntoView({ block: 'center' });
      texto.focus({ preventScroll: true });
    });
  }

  if (!navigator.clipboard) return;
  const copias = {
    correo: () => correo,
    mensaje: () => `Para: ${correo}\nAsunto: ${motivo().value}\n\n${texto.value.trim()}`,
  };
  for (const boton of document.querySelectorAll('[data-copiar]')) {
    const rotulo = boton.textContent;
    boton.hidden = false;
    boton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copias[boton.dataset.copiar]());
        boton.textContent = 'Copiado';
      } catch {
        boton.textContent = 'No se pudo copiar';
      }
      setTimeout(() => (boton.textContent = rotulo), 2500);
    });
  }
})();
