// Un Markdown pequeño para las páginas del laboratorio. Todo se escapa antes de dar formato,
// los enlaces solo pueden ser https:// o anclas, y no hay HTML en bruto.
import { crudo, esc } from './html.mjs';

const SEVERIDADES = { crítica: 'critica', alta: 'alta', media: 'media', baja: 'baja' };

export const idDe = (texto) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function enLinea(texto) {
  // Primero los códigos: lo de dentro no se interpreta.
  return texto
    .split(/(`[^`]+`)/)
    .map((trozo) => {
      if (trozo.length > 2 && trozo.startsWith('`') && trozo.endsWith('`')) return `<code>${esc(trozo.slice(1, -1))}</code>`;
      return esc(trozo)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (todo, nombre, url) =>
          /^(https:\/\/[^\s"'<>]+|#[a-z0-9-]+)$/.test(url) ? `<a href="${url}">${nombre}</a>` : todo);
    })
    .join('');
}

function bloqueCodigo(lineas, lenguaje) {
  const consola = lenguaje === 'bash' || lenguaje === 'consola';
  const cuerpo = lineas
    .map((l) => {
      if (consola && l.startsWith('$ ')) return `<span class="ps">$ </span>${esc(l.slice(2))}`;
      if (consola && l.startsWith('# ')) return `<span class="cm">${esc(l)}</span>`;
      return esc(l);
    })
    .join('\n');
  return `<pre tabindex="0"><code>${cuerpo}</code></pre>`;
}

const celdas = (linea) => linea.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

function celda(texto) {
  const clase = SEVERIDADES[texto.toLowerCase()];
  return clase ? `<span class="sev sev-${clase}">${esc(texto)}</span>` : enLinea(texto);
}

function tabla(filas) {
  const [cabecera, , ...cuerpo] = filas.map(celdas);
  return `<div class="tabla"><table><thead><tr>${cabecera.map((c) => `<th scope="col">${enLinea(c)}</th>`).join('')}</tr></thead><tbody>${cuerpo
    .map((fila) => `<tr>${fila.map((c, n) => `<td${n > 0 ? ` data-t="${esc(cabecera[n] ?? '')}"` : ''}>${celda(c)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table></div>`;
}

// Devuelve el HTML y los títulos de nivel 2, para el índice lateral.
export function renderizar(texto, { base = '', ruta = 'markdown' } = {}) {
  const lineas = texto.split(/\r?\n/);
  const salida = [];
  const titulos = [];
  const usados = new Set();
  let i = 0;

  const fallo = (motivo) => {
    throw new Error(`${ruta}: línea ${i + 1}: ${motivo}`);
  };
  const empiezaBloque = (l) => /^(#{2,3} |```|> |- |\d+\. |\|)/.test(l);

  while (i < lineas.length) {
    const linea = lineas[i];
    if (!linea.trim()) {
      i++;
      continue;
    }

    const titulo = /^(#{2,3}) (.+)$/.exec(linea);
    if (titulo) {
      const nivel = titulo[1].length;
      let id = idDe(titulo[2]);
      if (usados.has(id)) fallo(`hay dos títulos que dan el mismo identificador "${id}"`);
      usados.add(id);
      if (nivel === 2) titulos.push({ id, texto: titulo[2] });
      salida.push(`<h${nivel} id="${id}">${enLinea(titulo[2])}</h${nivel}>`);
      i++;
      continue;
    }

    if (linea.startsWith('```')) {
      const lenguaje = linea.slice(3).trim();
      const codigo = [];
      i++;
      while (i < lineas.length && !lineas[i].startsWith('```')) codigo.push(lineas[i++]);
      if (i >= lineas.length) fallo('bloque de código sin cerrar');
      i++;
      salida.push(bloqueCodigo(codigo, lenguaje));
      continue;
    }

    if (linea.startsWith('> ')) {
      const cita = [];
      while (i < lineas.length && lineas[i].startsWith('> ')) cita.push(lineas[i++].slice(2));
      salida.push(`<blockquote><p>${enLinea(cita.join(' '))}</p></blockquote>`);
      continue;
    }

    if (/^(- |\d+\. )/.test(linea)) {
      const ordenada = /^\d+\. /.test(linea);
      const patron = ordenada ? /^\d+\. / : /^- /;
      const items = [];
      while (i < lineas.length && patron.test(lineas[i])) items.push(lineas[i++].replace(patron, ''));
      const etiqueta = ordenada ? 'ol' : 'ul';
      salida.push(`<${etiqueta}${ordenada ? '' : ' class="puntos"'}>${items.map((x) => `<li>${enLinea(x)}</li>`).join('')}</${etiqueta}>`);
      continue;
    }

    if (linea.startsWith('|')) {
      const filas = [];
      while (i < lineas.length && lineas[i].startsWith('|')) filas.push(lineas[i++]);
      if (filas.length < 3 || !/^\|?\s*:?-{3,}/.test(filas[1])) fallo('una tabla necesita cabecera, línea de guiones y al menos una fila');
      salida.push(tabla(filas));
      continue;
    }

    const imagen = /^!\[([^\]]+)\]\((capturas\/[a-z0-9-]+\.(?:webp|png|jpg))\)$/.exec(linea.trim());
    if (imagen) {
      salida.push(`<figure><img src="${base}${imagen[2]}" alt="${esc(imagen[1])}" loading="lazy" decoding="async"><figcaption>${esc(imagen[1])}</figcaption></figure>`);
      i++;
      continue;
    }

    const parrafo = [linea];
    i++;
    while (i < lineas.length && lineas[i].trim() && !empiezaBloque(lineas[i])) parrafo.push(lineas[i++]);
    salida.push(`<p>${enLinea(parrafo.join(' '))}</p>`);
  }

  return { html: crudo(salida.join('\n')), titulos };
}

