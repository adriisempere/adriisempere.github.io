import { ESTADOS } from './contenido.mjs';
import { crudo, html } from './html.mjs';
import { clave, dibujarPlano, iconoBaluarte, MARCA } from './plano.mjs';

const mes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
// La rejilla se lee por filas y los baluartes van en el sentido del reloj.
const POR_FILAS = [0, 1, 3, 2];

export const marca = crudo(`<svg class="marca" viewBox="140 140 720 720" aria-hidden="true"><path d="${MARCA}"/></svg>`);

function detalle(lineas) {
  const puntos = lineas.filter((l) => l.startsWith('- '));
  return html`<details><summary>Cómo está hecho</summary>
${lineas.filter((l) => !l.startsWith('- ')).map((l) => html`<p>${l}</p>`)}
${puntos.length > 0 && html`<ul class="puntos">${puntos.map((l) => html`<li>${l.slice(2)}</li>`)}</ul>`}
</details>`;
}

const ficha = (p) => html`
<article class="ficha" id="p-${p.slug}" data-p="${p.slug}">
${crudo(clave(p))}
<div>
<h3>${p.titulo}</h3>
<p>${p.resumen}</p>
<p class="datos"><span class="estado ${p.estado}">${ESTADOS[p.estado]}</span><time datetime="${p.fecha}">${mes.format(new Date(`${p.fecha}T12:00:00Z`))}</time><span>${p.tecnologias.join(', ')}</span></p>
${(p.enlace || p.codigo) &&
  html`<p class="enlaces">${p.enlace && html`<a href="${p.enlace}">Visitar ${p.titulo}</a>`}${p.codigo && html`<a href="${p.codigo}">Ver el código</a>`}</p>`}
${p.detalle.length > 0 && detalle(p.detalle)}
</div>
</article>`;

const hito = (h) => html`
<li>
<h3>${h.que}</h3>
<p>${h.donde}${h.enCurso && html` <span class="estado">En curso</span>`}</p>
${h.detalle && html`<p>${h.detalle}</p>`}
</li>`;

const practica = (p) => html`
<article class="practica">
<h3>${p.titulo}</h3>
<p class="origen">${p.origen}</p>
<p>${p.resumen}</p>
${p.pasos &&
  html`<details><summary>Ver los pasos</summary><dl>${Object.entries(p.pasos).map(([paso, texto]) => html`<dt>${paso}</dt><dd>${texto}</dd>`)}</dl></details>`}
</article>`;

const servicio = (s, i, email) => html`
<article class="servicio" id="servicio-${s.id}">
<h3>${crudo(iconoBaluarte(i))}${s.nombre}</h3>
<p>${s.texto}</p>
<ul class="puntos">${s.incluye.map((x) => html`<li>${x}</li>`)}</ul>
${s.condicion && html`<p class="condicion">${s.condicion}</p>`}
<a href="mailto:${email}?subject=${encodeURIComponent(`Consulta: ${s.nombre}`)}">Consultar sobre ${s.nombre.toLowerCase()}</a>
</article>`;

// `proyectos` llega del más antiguo al más nuevo: así cada edificio conserva su solar.
export function pagina(sitio, proyectos, { hayCv }) {
  const legal = sitio.avisoLegal;
  const lista = [...proyectos].reverse().sort((a, b) => b.destacado - a.destacado);

  return html`<header class="cabecera">
<a class="firma" href="#inicio">${marca}<span>${sitio.nombre}</span></a>
<nav aria-label="Secciones"><a href="#proyectos">Proyectos</a><a href="#trayectoria">Trayectoria</a><a href="#practicas">Prácticas</a><a href="#servicios">Servicios</a><a href="#contacto">Contacto</a></nav>
</header>
<main>
<div class="territorio" id="inicio">
<div class="presentacion">
<h1>${sitio.nombre.split(' ').map((parte) => html`<span>${parte}</span> `)}</h1>
<p class="titular">${sitio.titular}</p>
<p>${sitio.entradilla}</p>
<p class="acciones"><a class="boton lleno" href="#contacto">Escríbeme</a>${hayCv && html`<a class="boton" href="cv.pdf" download>Descargar CV</a>`}<a class="boton" href="#proyectos">Ver proyectos</a></p>
</div>
<figure class="mapa">
${crudo(dibujarPlano(proyectos, sitio.servicios))}
<figcaption>
<p id="pie-plano">Pulsa un edificio para ver el proyecto, o un baluarte para ver el servicio.</p>
<ul class="leyenda">${Object.entries(ESTADOS).map(([estado, nombre]) => html`<li class="${estado}">${nombre}</li>`)}</ul>
</figcaption>
</figure>
<section class="proyectos" id="proyectos" aria-labelledby="t-proyectos">
<h2 id="t-proyectos">Proyectos</h2>
${lista.map(ficha)}
</section>
</div>

<section class="ancho columnas" id="trayectoria" aria-labelledby="t-trayectoria">
<div>
<h2 id="t-trayectoria">Trayectoria</h2>
<ul class="hitos">${sitio.trayectoria.map(hito)}</ul>
</div>
<div>
<h2>Competencias</h2>
<dl>${Object.entries(sitio.competencias).map(([area, lista]) => html`<dt>${area}</dt><dd>${lista}</dd>`)}</dl>
</div>
</section>

<section class="ancho" id="practicas" aria-labelledby="t-practicas">
<h2 id="t-practicas">Prácticas</h2>
<p class="intro">Retos resueltos, con el fallo y su corrección, y una práctica de redes.</p>
<div class="practicas">${sitio.practicas.map(practica)}</div>
</section>

<section class="ancho" id="servicios" aria-labelledby="t-servicios">
<h2 id="t-servicios">Servicios</h2>
<p class="intro">Encargos pequeños de web, redes y seguridad.</p>
<div class="cuartelado">${POR_FILAS.map((i) => servicio(sitio.servicios[i], i, sitio.email))}</div>
</section>

<section class="ancho" id="contacto" aria-labelledby="t-contacto">
<h2 id="t-contacto">Contacto</h2>
<p class="intro">¿Buscas a alguien para tu equipo o tienes un encargo? Escríbeme.</p>
<p class="linea-correo"><a class="correo" href="mailto:${sitio.email}">${sitio.email}</a></p>
<p class="acciones"><button class="boton" type="button" id="copiar" data-correo="${sitio.email}" hidden>Copiar dirección</button>${Object.entries(sitio.enlaces).map(([nombre, url]) => html`<a class="boton" href="${url}" rel="me">${nombre}</a>`)}</p>
</section>
</main>
<footer>
<p>Sin cookies ni rastreadores.</p>
${legal.titular && legal.nif && legal.direccion &&
  html`<details><summary>Aviso legal</summary><p>Titular: ${legal.titular}. NIF: ${legal.nif}. Dirección: ${legal.direccion}. Correo: ${sitio.email}.</p></details>`}
</footer>`.toString();
}
