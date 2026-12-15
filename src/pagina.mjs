import { ESTADOS } from './contenido.mjs';
import { crudo, html } from './html.mjs';
import { clave, dibujarPlano, iconoBaluarte, MARCA } from './plano.mjs';

const mes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
// La rejilla se lee por filas y los baluartes van en el sentido del reloj.
const POR_FILAS = [0, 1, 3, 2];
const SECCIONES = [['proyectos', 'Proyectos'], ['trayectoria', 'Trayectoria'], ['laboratorio', 'Laboratorio'], ['servicios', 'Servicios'], ['contacto', 'Contacto']];

export const marca = crudo(`<svg class="marca" viewBox="140 140 720 720" aria-hidden="true"><path d="${MARCA}"/></svg>`);

const etiquetas = (lista) => html`<ul class="etiquetas">${lista.map((e) => html`<li>${e}</li>`)}</ul>`;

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
<p class="datos"><span class="estado ${p.estado}">${ESTADOS[p.estado]}</span><time datetime="${p.fecha}">${mes.format(new Date(`${p.fecha}T12:00:00Z`))}</time></p>
<p>${p.resumen}</p>
${p.imagen && html`<a class="captura" href="${p.imagen}"><img src="${p.imagen}" alt="${p.pie}" width="1200" height="800" loading="lazy" decoding="async"></a>`}
${etiquetas(p.tecnologias)}
${(p.enlace || p.codigo) &&
  html`<p class="enlaces">${p.enlace && html`<a href="${p.enlace}">Visitar ${p.titulo}</a>`}${p.codigo && html`<a href="${p.codigo}">Ver el código</a>`}</p>`}
${p.detalle.length > 0 && detalle(p.detalle)}
</div>
</article>`;

const hito = (h) => html`
<li${h.enCurso && crudo(' class="en-curso"')}>
<h3>${h.que}</h3>
<p>${h.donde}${h.enCurso && ', en curso'}</p>
${h.detalle && html`<p>${h.detalle}</p>`}
</li>`;

const practica = (p) => html`
<article class="practica">
<h3>${p.titulo}</h3>
<p class="origen">${p.origen}</p>
<p>${p.resumen}</p>
${etiquetas(p.etiquetas)}
${p.pasos &&
  html`<details><summary>Ver los pasos</summary><dl>${Object.entries(p.pasos).map(([paso, texto]) => html`<dt>${paso}</dt><dd>${texto}</dd>`)}</dl></details>`}
</article>`;

const servicio = (s, i, email) => html`
<article class="servicio" id="servicio-${s.id}">
<h3>${crudo(iconoBaluarte(i))}${s.nombre}</h3>
<p>${s.texto}</p>
<ul class="puntos">${s.incluye.map((x) => html`<li>${x}</li>`)}</ul>
${s.condicion && html`<p class="condicion">${s.condicion}</p>`}
<a class="consultar" data-motivo="${s.motivo}" href="mailto:${email}?subject=${encodeURIComponent(`Consulta: ${s.nombre}`)}">Consultar sobre ${s.nombre.toLowerCase()}</a>
</article>`;

function contacto(sitio, hayCv) {
  const { email, enlaces } = sitio;
  return html`<section class="ancho contacto" id="contacto" aria-labelledby="t-contacto">
<div>
<h2 id="t-contacto">Contacto</h2>
<p class="intro">${sitio.contacto.entrada}</p>
<dl class="vias">
<dt>Correo</dt>
<dd><a class="correo" href="mailto:${email}">${email}</a><button class="boton menor" type="button" data-copiar="correo" hidden>Copiar dirección</button></dd>
${Object.entries(enlaces).map(([nombre, url]) => html`<dt>${nombre}</dt><dd><a href="${url}" rel="me">${url.replace(/^https:\/\/(www\.)?/, '')}</a></dd>`)}
${hayCv && html`<dt>Currículum</dt><dd><a href="cv.pdf" download="CV ${sitio.nombre}.pdf">Descargar en PDF</a></dd>`}
</dl>
</div>
<div class="redactor" id="redactor" data-correo="${email}" hidden>
<fieldset>
<legend>¿Sobre qué quieres hablar?</legend>
${sitio.contacto.motivos.map((m, i) => html`<label><input type="radio" name="motivo" value="${m.nombre}" data-guia="${m.guia}"${i === 0 && crudo(' checked')}><span>${m.nombre}</span></label>`)}
</fieldset>
<label class="campo" for="mensaje">Tu mensaje</label>
<textarea id="mensaje" rows="6"></textarea>
<p class="acciones"><a class="boton lleno" id="enviar" href="mailto:${email}">Abrir en tu correo</a><button class="boton" type="button" data-copiar="mensaje" hidden>Copiar mensaje</button></p>
<p class="nota">Esta web no envía ni guarda nada: el mensaje sale desde tu correo.</p>
</div>
</section>`;
}

export function pagina(sitio, proyectos, { hayCv }) {
  const legal = sitio.avisoLegal;

  return html`<header class="cabecera">
<a class="firma" href="#inicio">${marca}<span>${sitio.nombre}</span></a>
<nav aria-label="Secciones">${SECCIONES.map(([id, nombre]) => html`<a href="#${id}">${nombre}</a>`)}</nav>
</header>
<main>
<div class="territorio" id="inicio">
<div class="presentacion">
<h1>${sitio.nombre.split(' ').map((parte) => html`<span>${parte}</span> `)}</h1>
<p class="titular">${sitio.titular}</p>
<p>${sitio.entradilla}</p>
<p class="acciones"><a class="boton lleno" href="#contacto">Escríbeme</a>${hayCv && html`<a class="boton" href="cv.pdf" download="CV ${sitio.nombre}.pdf">Descargar CV</a>`}<a class="boton" href="#proyectos">Ver proyectos</a>${Object.entries(sitio.enlaces).map(([nombre, url]) => html`<a class="suelto" href="${url}" rel="me">${nombre}</a>`)}</p>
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
${proyectos.map(ficha)}
</section>
</div>

<section class="ancho columnas" id="trayectoria" aria-labelledby="t-trayectoria">
<div>
<h2 id="t-trayectoria">Trayectoria</h2>
<ul class="hitos">${sitio.trayectoria.map(hito)}</ul>
</div>
<div>
<h2>Competencias</h2>
<dl class="competencias">${Object.entries(sitio.competencias).map(([area, lista]) => html`<dt>${area}</dt><dd>${etiquetas(lista)}</dd>`)}</dl>
</div>
</section>

<section class="ancho" id="laboratorio" aria-labelledby="t-laboratorio">
<h2 id="t-laboratorio">Laboratorio</h2>
<p class="intro">Retos de intrusión resueltos, con el fallo y cómo corregirlo, y prácticas de redes.</p>
<div class="practicas">${sitio.practicas.map(practica)}</div>
</section>

<section class="ancho" id="servicios" aria-labelledby="t-servicios">
<h2 id="t-servicios">Servicios</h2>
<p class="intro">Proyectos como freelance, con el alcance acordado desde el principio.</p>
<div class="cuartelado">${POR_FILAS.map((i) => servicio(sitio.servicios[i], i, sitio.email))}</div>
</section>

${contacto(sitio, hayCv)}
</main>
<footer>
<p><strong>${sitio.nombre}</strong><br>Desarrollo web y ciberseguridad</p>
<p>${Object.entries(sitio.enlaces).map(([nombre, url]) => html`<a href="${url}" rel="me">${nombre}</a>`)}<a href="mailto:${sitio.email}">Correo</a><a href="${sitio.repositorio}">Código de esta web</a></p>
<p>Sin cookies ni rastreadores.</p>
${legal.titular && legal.nif && legal.direccion &&
  html`<details><summary>Aviso legal</summary><p>Titular: ${legal.titular}. NIF: ${legal.nif}. Dirección: ${legal.direccion}. Correo: ${sitio.email}.</p></details>`}
</footer>`.toString();
}
