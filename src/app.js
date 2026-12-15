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

  // Terminal: copia las respuestas de la plantilla y escribe lo tecleado solo como texto.
  const consola = document.getElementById('consola');
  const salida = document.getElementById('salida');
  const campo = document.getElementById('orden');
  const respuestas = document.getElementById('salidas').content;
  const ALIAS = { whoami: 'whoami', ls: 'proyectos', 'ls proyectos': 'proyectos', 'ls laboratorio': 'laboratorio', 'cat servicios': 'servicios', 'cat contacto': 'contacto', help: 'help', ayuda: 'help', '?': 'help' };
  const historial = [];
  let puesto = 0;

  const linea = (texto, clase) => {
    const p = document.createElement('p');
    p.className = clase;
    p.textContent = texto;
    salida.append(p);
  };
  // Una ficha corta se centra, para que el plano ilumine su edificio; una larga se deja arriba.
  const irA = (selector) => {
    const destino = document.querySelector(selector);
    destino?.scrollIntoView({ block: destino.getBoundingClientRect().height < innerHeight * 0.8 ? 'center' : 'start' });
  };

  const ejecutar = (escrito) => {
    const orden = escrito.trim().replace(/\s+/g, ' ');
    if (!orden) return;
    const eco = document.createElement('p');
    const aviso = document.createElement('span');
    const usuario = document.createElement('b');
    aviso.className = 'aviso';
    usuario.textContent = 'adrián@omarchy:';
    aviso.append(usuario, '~$ ');
    eco.append(aviso, orden);
    salida.append(eco);

    const clave = orden.toLowerCase().replace(/\.txt$/, '').replace(/\/$/, '');
    const [verbo, ...resto] = clave.split(' ');
    if (clave === 'clear' || clave === 'cls') {
      salida.replaceChildren();
    } else if (ALIAS[clave]) {
      salida.append(respuestas.querySelector(`[data-salida="${ALIAS[clave]}"]`).cloneNode(true));
    } else if (verbo === 'open' || verbo === 'cd') {
      const nombre = resto.join(' ');
      const ficha = [...document.querySelectorAll('.ficha')].find((f) => f.dataset.p === nombre || f.querySelector('.clave text')?.textContent.toLowerCase() === nombre);
      const maquina = [...respuestas.querySelectorAll('[data-salida="laboratorio"] a')].find((a) => a.getAttribute('href').split('/')[1] === nombre);
      if (ficha) {
        linea(`abriendo ${ficha.dataset.p}`, 't-gris');
        irA(`#p-${ficha.dataset.p}`);
      } else if (maquina) {
        linea(`abriendo ${nombre}`, 't-gris');
        location.href = maquina.getAttribute('href');
      } else {
        linea(`${nombre || 'nada'}: no existe. Prueba con ls proyectos/ o ls laboratorio/`, 't-gris');
      }
    } else if (verbo === 'sudo') {
      linea('visitante no figura en sudoers. Se notificará este incidente.', 't-gris');
    } else {
      linea(`${verbo}: orden no encontrada. Escribe help.`, 't-gris');
    }
    // Al final de la salida; si la respuesta no cabe, con la orden arriba para ver el principio.
    if (!eco.isConnected) return;
    const inicio = eco.getBoundingClientRect().top - salida.getBoundingClientRect().top + salida.scrollTop;
    salida.scrollTop = Math.min(salida.scrollHeight - salida.clientHeight, inicio);
  };

  salida.addEventListener('click', (evento) => {
    const fila = evento.target.closest('[data-ir]');
    if (fila) irA(fila.dataset.ir);
    else if (matchMedia('(pointer: fine)').matches && getSelection().isCollapsed) campo.focus();
  });
  salida.addEventListener('pointerover', (evento) => {
    const fila = evento.target.closest('[data-p]');
    if (fila) marcar(fila.dataset.p);
  });
  salida.addEventListener('pointerout', (evento) => {
    if (evento.target.closest('[data-p]')) marcar(null);
  });
  document.getElementById('ordenes').addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-orden]');
    if (boton) ejecutar(boton.dataset.orden);
  });
  document.getElementById('orden-form').addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (campo.value.trim()) historial.push(campo.value);
    puesto = historial.length;
    ejecutar(campo.value);
    campo.value = '';
  });
  campo.addEventListener('keydown', (evento) => {
    if (evento.key !== 'ArrowUp' && evento.key !== 'ArrowDown') return;
    evento.preventDefault();
    puesto = Math.min(Math.max(puesto + (evento.key === 'ArrowUp' ? -1 : 1), 0), historial.length);
    campo.value = historial[puesto] ?? '';
  });

  ejecutar('whoami');
  consola.hidden = false;
  document.getElementById('ordenes').hidden = false;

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
