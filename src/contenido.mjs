import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const ESTADOS = {
  funciona: 'Funcionando',
  obras: 'En construcción',
  plano: 'En diseño',
};

const CLAVES = ['titulo', 'resumen', 'estado', 'fecha', 'tecnologias', 'enlace', 'codigo', 'orden', 'imagen', 'pie', 'borrador'];
const OBLIGATORIAS = ['titulo', 'resumen', 'estado', 'fecha'];

export const esSi = (v = '') => /^(si|sí|true)$/i.test(v);

// Separa la cabecera «clave: valor» entre --- del resto del archivo.
export function partir(texto, ruta, claves) {
  const fallo = (motivo) => {
    throw new Error(`${ruta}: ${motivo}`);
  };

  const lineas = texto.replace(/^﻿/, '').split(/\r?\n/);
  if (lineas[0].trim() !== '---') fallo('la primera línea debe ser ---');
  const fin = lineas.findIndex((l, i) => i > 0 && l.trim() === '---');
  if (fin < 0) fallo('falta el --- de cierre');

  const datos = {};
  for (let i = 1; i < fin; i++) {
    const linea = lineas[i].trim();
    if (!linea || linea.startsWith('#')) continue;
    const dos = linea.indexOf(':');
    if (dos < 0) fallo(`línea ${i + 1}: falta ":" en "${linea}"`);
    const clave = linea.slice(0, dos).trim();
    if (!claves.includes(clave)) fallo(`línea ${i + 1}: "${clave}" no existe. Valen: ${claves.join(', ')}`);
    datos[clave] = linea.slice(dos + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  return { datos, cuerpo: lineas.slice(fin + 1), fallo };
}

export const esFecha = (texto) => {
  const fecha = new Date(`${texto}T12:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(fecha.valueOf()) && fecha.toISOString().startsWith(texto);
};

export function leerFicha(texto, archivo) {
  const { datos, cuerpo, fallo } = partir(texto, `contenido/proyectos/${archivo}`, CLAVES);

  for (const clave of OBLIGATORIAS) if (!datos[clave]) fallo(`falta "${clave}"`);
  if (!Object.hasOwn(ESTADOS, datos.estado)) fallo(`estado "${datos.estado}" no vale. Usa: funciona, obras o plano`);

  if (!esFecha(datos.fecha)) fallo(`fecha "${datos.fecha}" no vale. Escríbela como AAAA-MM-DD`);

  // Nada de http: ni javascript:
  for (const clave of ['enlace', 'codigo']) {
    if (datos[clave] && !/^https:\/\/[^\s"'<>]+$/.test(datos[clave])) fallo(`"${clave}" debe empezar por https://`);
  }

  if (datos.orden && !/^\d+$/.test(datos.orden)) fallo(`orden "${datos.orden}" debe ser un número`);
  if (datos.imagen && !/^capturas\/[a-z0-9-]+\.(webp|png|jpg)$/.test(datos.imagen)) fallo('"imagen" debe ser capturas/nombre.webp, .png o .jpg');
  if (datos.imagen && !datos.pie) fallo('con "imagen" hace falta "pie", que describe la captura');

  return {
    ...datos,
    orden: Number(datos.orden ?? Infinity),
    tecnologias: (datos.tecnologias ?? '').split(',').map((t) => t.trim()).filter(Boolean),
    detalle: cuerpo.map((l) => l.trim()).filter(Boolean),
    borrador: esSi(datos.borrador),
  };
}

const letra = (i) => (i < 26 ? '' : letra(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26));

// El orden de la lista es el de las letras del plano.
export async function leerProyectos(carpeta) {
  const archivos = (await readdir(carpeta)).filter((a) => a.endsWith('.md') && !a.startsWith('_'));
  const fichas = [];
  for (const archivo of archivos) {
    const slug = archivo.slice(0, -3);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`contenido/proyectos/${archivo}: el nombre solo puede llevar minúsculas, números y guiones`);
    }
    fichas.push({ slug, ...leerFicha(await readFile(join(carpeta, archivo), 'utf8'), archivo) });
  }
  return fichas
    .filter((f) => !f.borrador)
    .sort((a, b) => (a.orden === b.orden ? 0 : a.orden < b.orden ? -1 : 1) || b.fecha.localeCompare(a.fecha) || a.slug.localeCompare(b.slug))
    .map((f, i) => ({ ...f, letra: letra(i) }));
}
