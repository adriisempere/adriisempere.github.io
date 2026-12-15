// Máquinas de práctica: un archivo Markdown por máquina en contenido/laboratorio/.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cabecera, etiquetas, mes, pie } from './comun.mjs';
import { esFecha, esSi, partir } from './contenido.mjs';
import { html } from './html.mjs';
import { renderizar } from './markdown.mjs';

export const PLATAFORMAS = ['TryHackMe', 'Hack The Box', 'Clase', 'Propio'];

const CLAVES = ['titulo', 'plataforma', 'nivel', 'fecha', 'resumen', 'cadena', 'tecnicas', 'herramientas', 'orden', 'publicar'];
const OBLIGATORIAS = ['titulo', 'plataforma', 'nivel', 'resumen', 'cadena', 'tecnicas'];
const lista = (texto = '', separador = ',') => texto.split(separador).map((t) => t.trim()).filter(Boolean);

export async function leerLaboratorio(carpeta) {
  const archivos = (await readdir(carpeta)).filter((a) => a.endsWith('.md') && !a.startsWith('_'));
  const maquinas = [];
  for (const archivo of archivos) {
    const slug = archivo.slice(0, -3);
    const ruta = `contenido/laboratorio/${archivo}`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`${ruta}: el nombre solo puede llevar minúsculas, números y guiones`);

    const { datos, cuerpo, fallo } = partir(await readFile(join(carpeta, archivo), 'utf8'), ruta, CLAVES);
    for (const clave of OBLIGATORIAS) if (!datos[clave]) fallo(`falta "${clave}"`);
    if (!PLATAFORMAS.includes(datos.plataforma)) fallo(`plataforma "${datos.plataforma}" no vale. Usa: ${PLATAFORMAS.join(', ')}`);
    if (datos.fecha && !esFecha(datos.fecha)) fallo(`fecha "${datos.fecha}" no vale. Escríbela como AAAA-MM-DD`);
    if (datos.orden && !/^\d+$/.test(datos.orden)) fallo(`orden "${datos.orden}" debe ser un número`);
    if (datos.publicar && !/^(si|sí|no|true|false)$/i.test(datos.publicar)) fallo('"publicar" debe ser sí o no');

    maquinas.push({
      slug,
      ...datos,
      orden: Number(datos.orden ?? Infinity),
      tecnicas: lista(datos.tecnicas),
      herramientas: lista(datos.herramientas),
      cadena: lista(datos.cadena, '>'),
      texto: cuerpo.join('\n'),
      // Sin «publicar: no» se publica. Así una máquina de clase espera hasta que haya permiso.
      publicar: datos.publicar === undefined || esSi(datos.publicar),
    });
  }
  return maquinas
    .filter((m) => m.publicar)
    .sort(
      (a, b) =>
        PLATAFORMAS.indexOf(a.plataforma) - PLATAFORMAS.indexOf(b.plataforma) ||
        (a.orden === b.orden ? 0 : a.orden < b.orden ? -1 : 1) ||
        (b.fecha ?? '').localeCompare(a.fecha ?? '') ||
        a.slug.localeCompare(b.slug),
    );
}

const agrupar = (maquinas) =>
  PLATAFORMAS.map((p) => [p, maquinas.filter((m) => m.plataforma === p)]).filter(([, lote]) => lote.length > 0);

const unidades = (plataforma, n) => {
  const [uno, varios] = plataforma === 'TryHackMe' ? ['sala', 'salas'] : ['máquina', 'máquinas'];
  return `${n} ${n === 1 ? uno : varios}`;
};

const fecha = (m) => m.fecha && html`<time datetime="${m.fecha}">${mes.format(new Date(`${m.fecha}T12:00:00Z`))}</time>`;

const fila = (m) => html`
<li class="maquina">
<div>
<p class="m-titulo"><a href="laboratorio/${m.slug}/">${m.titulo}</a></p>
<p class="m-resumen">${m.resumen}</p>
</div>
<div>
${etiquetas(m.tecnicas)}
<p class="datos"><span>${m.nivel}</span>${fecha(m)}</p>
</div>
</li>`;

// La sección de la portada.
export const indice = (maquinas) => html`<section class="ancho" id="laboratorio" aria-labelledby="t-laboratorio">
<h2 id="t-laboratorio">Laboratorio</h2>
<p class="intro">Máquinas de práctica resueltas en laboratorios autorizados. Cada una tiene su página con el camino seguido, los fallos encontrados y cómo corregirlos.</p>
${agrupar(maquinas).map(
  ([plataforma, lote]) => html`<div class="plataforma">
<h3>${plataforma}<span class="cuenta">${unidades(plataforma, lote.length)}</span></h3>
<ul class="maquinas">${lote.map(fila)}</ul>
</div>`,
)}
<p class="nota">Las páginas explican el método y no incluyen contraseñas ni banderas.</p>
</section>`;

const vecina = (m, sentido) => html`<a class="${sentido}" href="../${m.slug}/"><span class="v-sentido">${sentido === 'anterior' ? 'Anterior' : 'Siguiente'}</span><span class="v-titulo">${m.titulo}</span></a>`;

// La página de una máquina. Está en laboratorio/<nombre>/, así que la raíz queda dos niveles arriba.
export function paginaMaquina(sitio, m, hermanas) {
  const base = '../../';
  const { html: cuerpo, titulos } = renderizar(m.texto, { base, ruta: `contenido/laboratorio/${m.slug}.md` });
  const puesto = hermanas.indexOf(m);
  const anterior = hermanas[puesto - 1];
  const siguiente = hermanas[puesto + 1];

  return html`${cabecera(sitio, base)}
<main class="articulo">
<p class="migas"><a href="${base}#laboratorio">Laboratorio</a><span aria-hidden="true">/</span><span>${m.plataforma}</span></p>
<h1>${m.titulo}</h1>
<p class="datos"><span>${m.plataforma}</span><span>${m.nivel}</span>${fecha(m)}</p>
<p class="entrada">${m.resumen}</p>
<ol class="cadena" aria-label="Cadena de ataque">${m.cadena.map((paso) => html`<li>${paso}</li>`)}</ol>
${m.herramientas.length > 0 && html`<p class="herramientas"><span>Herramientas</span>${etiquetas(m.herramientas)}</p>`}
<div class="documento">
<nav class="indice" aria-label="En esta página">
<p>En esta página</p>
<ul>${titulos.map((t) => html`<li><a href="#${t.id}">${t.texto}</a></li>`)}</ul>
</nav>
<div class="texto">
${cuerpo}
<p class="nota">Pruebas hechas en un laboratorio autorizado. Esta página explica el método y no incluye contraseñas ni banderas.</p>
</div>
</div>
<nav class="vecinas" aria-label="Más de ${m.plataforma}">
<p class="volver"><a href="${base}#laboratorio">Volver al laboratorio</a></p>
${anterior && vecina(anterior, 'anterior')}${siguiente && vecina(siguiente, 'siguiente')}
</nav>
</main>
${pie(sitio)}`.toString();
}
