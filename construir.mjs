// node construir.mjs         genera dist/
// node construir.mjs --ver   lo sirve en local y reconstruye al guardar
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marca } from './src/comun.mjs';
import { leerProyectos } from './src/contenido.mjs';
import { html } from './src/html.mjs';
import { leerLaboratorio, paginaMaquina } from './src/laboratorio.mjs';
import { pagina } from './src/pagina.mjs';
import { MARCA } from './src/plano.mjs';
import { dibujarTerreno } from './src/terreno.mjs';

const raiz = dirname(fileURLToPath(import.meta.url));
const en = (...ruta) => join(raiz, ...ruta);

const minimizarCss = (css) =>
  css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{};,]) ?/g, '$1').replace(/: /g, ':').replace(/;}/g, '}').trim();
// Solo sangrías y comentarios de línea entera: sin un parser no conviene tocar más.
const minimizarJs = (js) => js.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//')).join('\n');
const hash = (texto) => `'sha256-${createHash('sha256').update(texto).digest('base64')}'`;

const documento = (csp, cabeza, cuerpo) => `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; ${csp}">
${cabeza}
</head>
<body>
${cuerpo}
</body>
</html>
`;

// Las rutas del CSS son relativas a la página; en laboratorio/<nombre>/ hay que subir dos niveles.
const conBase = (css, base) => css.replaceAll('url(fuentes/', `url(${base}fuentes/`).replaceAll('url(terreno.svg)', `url(${base}terreno.svg)`);

function portada(sitio, proyectos, maquinas, css, js) {
  const titulo = `${sitio.nombre}: desarrollo web y ciberseguridad`;
  const csp = `style-src ${hash(css)}; script-src ${hash(js)}; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'`;
  const cabeza = html`<title>${titulo}</title>
<meta name="description" content="${sitio.titular}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#0e141a">
<link rel="canonical" href="${sitio.url}/">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${sitio.titular}">
<meta property="og:url" content="${sitio.url}/">
<meta property="og:image" content="${sitio.url}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fuentes/titulos.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fuentes/texto.woff2" as="font" type="font/woff2" crossorigin>`;
  const cuerpo = pagina(sitio, proyectos, maquinas, { hayCv: existsSync(en('estatico', 'cv.pdf')) }).replace(/\n+/g, '\n');
  return documento(csp, `${cabeza}\n<style>${css}</style>`, `${cuerpo}\n<script>${js}</script>`);
}

function paginaDeMaquina(sitio, m, hermanas, css) {
  const base = '../../';
  const titulo = `${m.titulo}, ${m.plataforma}: documentación | ${sitio.nombre}`;
  const direccion = `${sitio.url}/laboratorio/${m.slug}/`;
  // Sin JavaScript: estas páginas se leen enteras.
  const csp = `style-src ${hash(css)}; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'`;
  const cabeza = html`<title>${titulo}</title>
<meta name="description" content="${m.resumen}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#0e141a">
<link rel="canonical" href="${direccion}">
<meta property="og:type" content="article">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${m.resumen}">
<meta property="og:url" content="${direccion}">
<meta property="og:image" content="${sitio.url}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${base}fuentes/titulos.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}fuentes/texto.woff2" as="font" type="font/woff2" crossorigin>`;
  return documento(csp, `${cabeza}\n<style>${css}</style>`, paginaMaquina(sitio, m, hermanas).replace(/\n+/g, '\n'));
}

function noEncontrada(sitio) {
  const css = 'body{margin:0;min-height:100vh;display:grid;place-content:center;gap:1rem;padding:2rem;text-align:center;background:#0e141a;color:#e8eef2;font:1.2rem/1.5 system-ui,sans-serif}.marca{width:5rem;height:5rem;margin:auto;fill:#7fd0e8}a{color:#f4c95d}';
  // Ruta absoluta: la 404 se sirve desde cualquier dirección.
  const inicio = new URL(`${sitio.url}/`).pathname;
  return documento(
    `style-src ${hash(css)}`,
    `<title>Página no encontrada</title>\n<style>${css}</style>`,
    html`${marca}<h1>Esta página no existe</h1><p><a href="${inicio}">Volver a la portada</a></p>`,
  );
}

async function construir() {
  const { default: sitio } = await import(pathToFileURL(en('contenido', 'sitio.mjs')).href);
  if (!/^https:\/\/\S+[^/]$/.test(sitio.url)) throw new Error('contenido/sitio.mjs: "url" debe empezar por https:// y no acabar en /');
  if (sitio.servicios.length !== 4) throw new Error('contenido/sitio.mjs: deben ser 4 servicios, uno por baluarte');

  const proyectos = await leerProyectos(en('contenido', 'proyectos'));
  for (const p of proyectos) {
    if (p.imagen && !existsSync(en('estatico', p.imagen))) throw new Error(`contenido/proyectos/${p.slug}.md: no existe estatico/${p.imagen}`);
  }
  const motivos = sitio.contacto.motivos.map((m) => m.nombre);
  const suelto = sitio.servicios.find((s) => !motivos.includes(s.motivo));
  if (suelto) throw new Error(`contenido/sitio.mjs: el servicio "${suelto.id}" tiene un motivo que no está en contacto.motivos`);
  const maquinas = await leerLaboratorio(en('contenido', 'laboratorio'));
  const css = minimizarCss(await readFile(en('src', 'estilos.css'), 'utf8'));
  const js = minimizarJs(await readFile(en('src', 'app.js'), 'utf8'));
  const archivos = {
    'index.html': portada(sitio, proyectos, maquinas, css, js),
    '404.html': noEncontrada(sitio),
    'favicon.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="140 140 720 720"><path fill="#7fd0e8" d="${MARCA}"/></svg>`,
    'terreno.svg': dibujarTerreno(),
  };

  const cssMaquina = conBase(css, '../../');
  for (const m of maquinas) {
    const hermanas = maquinas.filter((o) => o.plataforma === m.plataforma);
    archivos[`laboratorio/${m.slug}/index.html`] = paginaDeMaquina(sitio, m, hermanas, cssMaquina);
  }

  await rm(en('dist'), { recursive: true, force: true });
  await mkdir(en('dist'));
  await cp(en('estatico'), en('dist'), { recursive: true });
  await Promise.all(
    Object.entries(archivos).map(async ([nombre, contenido]) => {
      await mkdir(dirname(en('dist', nombre)), { recursive: true });
      await writeFile(en('dist', nombre), contenido);
    }),
  );
  console.log(`dist/: ${proyectos.length} proyectos, ${maquinas.length} máquinas, index.html de ${(Buffer.byteLength(archivos['index.html']) / 1024).toFixed(1)} KB`);
}

if (process.argv.includes('--ver')) {
  const { servir } = await import('./src/servidor.mjs');
  await servir(raiz);
} else {
  await construir().catch((e) => {
    console.error(`No se ha construido la web.\n${e.message}`);
    process.exit(1);
  });
}
