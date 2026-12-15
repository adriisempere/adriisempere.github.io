// Lo que comparten la portada y las páginas del laboratorio.
import { crudo, html } from './html.mjs';
import { MARCA } from './plano.mjs';

export const mes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const SECCIONES = [['proyectos', 'Proyectos'], ['trayectoria', 'Trayectoria'], ['laboratorio', 'Laboratorio'], ['servicios', 'Servicios'], ['contacto', 'Contacto']];

export const marca = crudo(`<svg class="marca" viewBox="140 140 720 720" aria-hidden="true"><path d="${MARCA}"/></svg>`);

export const etiquetas = (lista) => html`<ul class="etiquetas">${lista.map((e) => html`<li>${e}</li>`)}</ul>`;

// «base» es el camino hasta la raíz: vacío en la portada y ../../ en las páginas del laboratorio.
export const cabecera = (sitio, base = '') => html`<header class="cabecera">
<a class="firma" href="${base || '#inicio'}">${marca}<span>${sitio.nombre}<span class="cursor" aria-hidden="true">_</span></span></a>
<nav aria-label="Secciones">${SECCIONES.map(([id, nombre]) => html`<a href="${base}#${id}">${nombre}</a>`)}</nav>
</header>`;

export const pie = (sitio) => {
  const legal = sitio.avisoLegal;
  return html`<footer>
<p><strong>${sitio.nombre}</strong><br>Desarrollo web y ciberseguridad</p>
<p>${Object.entries(sitio.enlaces).map(([nombre, url]) => html`<a href="${url}" rel="me">${nombre}</a>`)}<a href="mailto:${sitio.email}">Correo</a><a href="${sitio.repositorio}">Código de esta web</a></p>
<p>Sin cookies ni rastreadores.</p>
${legal.titular && legal.nif && legal.direccion &&
  html`<details><summary>Aviso legal</summary><p>Titular: ${legal.titular}. NIF: ${legal.nif}. Dirección: ${legal.direccion}. Correo: ${sitio.email}.</p></details>`}
</footer>`;
};
