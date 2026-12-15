import { cabecera, etiquetas, marca, mes, pie } from './comun.mjs';
import { ESTADOS } from './contenido.mjs';
import { crudo, html } from './html.mjs';
import { indice } from './laboratorio.mjs';
import { clave, dibujarPlano, iconoBaluarte } from './plano.mjs';

// La rejilla se lee por filas y los baluartes van en el sentido del reloj.
const POR_FILAS = [0, 1, 3, 2];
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

const servicio = (s, i, email) => html`
<article class="servicio" id="servicio-${s.id}">
<h3>${crudo(iconoBaluarte(i))}${s.nombre}</h3>
<p>${s.texto}</p>
<ul class="puntos">${s.incluye.map((x) => html`<li>${x}</li>`)}</ul>
${s.condicion && html`<p class="condicion">${s.condicion}</p>`}
<a class="consultar" data-motivo="${s.motivo}" href="mailto:${email}?subject=${encodeURIComponent(`Consulta: ${s.nombre}`)}">Consultar sobre ${s.nombre.toLowerCase()}</a>
</article>`;

// La terminal copia sus respuestas de esta plantilla: el texto sale del mismo contenido que el resto de la web.
const ORDENES = ['whoami', 'ls proyectos/', 'cat servicios.txt', 'cat contacto.txt'];

function consola(sitio, proyectos, maquinas, hayCv) {
  const { email, enlaces, servicios } = sitio;
  const actual = sitio.trayectoria.find((h) => h.enCurso);
  return html`<div class="consola-caja">
<section class="consola" id="consola" aria-label="Terminal interactiva" hidden>
<div class="consola-barra">${marca}<span>adrian@omarchy: ~/fortaleza</span></div>
<div class="consola-salida" id="salida" role="log" tabindex="0" aria-label="Salida de la terminal"></div>
<form class="consola-linea" id="orden-form" autocomplete="off">
<label class="sr" for="orden">Orden</label>
<span class="aviso" aria-hidden="true"><b>adrián@omarchy:</b>~$&nbsp;</span>
<input id="orden" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="escribe help">
</form>
</section>
<p class="ordenes" id="ordenes" role="group" aria-label="Órdenes de ejemplo" hidden>${ORDENES.map((o) => html`<button type="button" data-orden="${o}">$ ${o}</button>`)}</p>
<template id="salidas">
<div data-salida="whoami">
<p>${sitio.nombre}</p>
<p class="t-cian">${sitio.titular}</p>
${actual && html`<p class="t-gris">Ahora: ${actual.que}, ${actual.donde}.</p>`}
</div>
<div data-salida="proyectos">
${proyectos.map((p) => html`<button class="t-fila" type="button" data-ir="#p-${p.slug}" data-p="${p.slug}"><span class="t-letra">${p.letra}</span><span>${p.slug}/</span><span class="estado ${p.estado}">${ESTADOS[p.estado].toLowerCase()}</span></button>`)}
<p class="t-gris">Pulsa uno para ir a su ficha, o escribe open y su nombre.</p>
</div>
<div data-salida="laboratorio">
${maquinas.map((m) => html`<a class="t-fila" href="laboratorio/${m.slug}/"><span class="t-malva">${m.slug}/</span><span class="t-gris">${m.plataforma.toLowerCase()}</span></a>`)}
<p class="t-gris">Cada una tiene su página con el método y la corrección.</p>
</div>
<div data-salida="servicios">
${servicios.map((s) => html`<button class="t-fila" type="button" data-ir="#servicio-${s.id}"><span class="t-malva">${s.nombre}</span></button>`)}
<p class="t-gris">Proyectos como freelance, con el alcance acordado.</p>
</div>
<div data-salida="contacto">
<p><a href="mailto:${email}">${email}</a></p>
${Object.entries(enlaces).map(([nombre, url]) => html`<p><a href="${url}" rel="me">${url.replace(/^https:\/\/(www\.)?/, '')}</a></p>`)}
${hayCv && html`<p><a href="cv.pdf" download="CV ${sitio.nombre}.pdf">cv.pdf</a></p>`}
</div>
<div data-salida="help">
<p><span class="t-cian">whoami</span>             quién soy</p>
<p><span class="t-cian">ls proyectos/</span>      lista de proyectos</p>
<p><span class="t-cian">ls laboratorio/</span>   máquinas resueltas</p>
<p><span class="t-cian">cat servicios.txt</span>  servicios</p>
<p><span class="t-cian">cat contacto.txt</span>   cómo escribirme</p>
<p><span class="t-cian">open</span> nombre         ir a un proyecto o máquina</p>
<p><span class="t-cian">clear</span>              limpiar</p>
</div>
</template>
</div>`;
}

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

export function pagina(sitio, proyectos, maquinas, { hayCv }) {
  return html`${cabecera(sitio)}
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
${consola(sitio, proyectos, maquinas, hayCv)}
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

${indice(maquinas)}

<section class="ancho" id="servicios" aria-labelledby="t-servicios">
<h2 id="t-servicios">Servicios</h2>
<p class="intro">Proyectos como freelance, con el alcance acordado desde el principio.</p>
<div class="cuartelado">${POR_FILAS.map((i) => servicio(sitio.servicios[i], i, sitio.email))}</div>
</section>

${contacto(sitio, hayCv)}
</main>
${pie(sitio)}`.toString();
}
