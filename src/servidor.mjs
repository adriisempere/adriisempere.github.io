// Vista local: reconstruye al guardar (hay que recargar el navegador).
import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

export async function servir(raiz, puerto = 4321) {
  // En otro proceso para no quedarse con los módulos en caché.
  const construir = () => new Promise((fin) => spawn(process.execPath, [join(raiz, 'construir.mjs')], { stdio: 'inherit' }).on('exit', fin));
  await construir();

  let espera;
  for (const carpeta of ['contenido', 'src', 'estatico']) {
    watch(join(raiz, carpeta), { recursive: true }, () => {
      clearTimeout(espera);
      espera = setTimeout(construir, 150);
    });
  }

  const dist = join(raiz, 'dist');
  createServer(async (peticion, respuesta) => {
    let ruta = normalize(join(dist, new URL(peticion.url, 'http://local').pathname));
    if (ruta !== dist && !ruta.startsWith(dist + sep)) ruta = dist;
    if (ruta === dist || ruta.endsWith(sep)) ruta = join(ruta, 'index.html');
    try {
      const datos = await readFile(ruta);
      respuesta.writeHead(200, { 'Content-Type': TIPOS[extname(ruta)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(datos);
    } catch {
      respuesta.writeHead(404, { 'Content-Type': TIPOS['.html'] }).end(await readFile(join(dist, '404.html')).catch(() => 'No encontrado'));
    }
  }).listen(puerto, '127.0.0.1', () => console.log(`http://localhost:${puerto}  (Ctrl+C para salir)`));
}
