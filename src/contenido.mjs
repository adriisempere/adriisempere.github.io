import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const ESTADOS = {
  funciona: 'En pie',
  obras: 'En obras',
  plano: 'En plano',
};

const CLAVES = ['titulo', 'resumen', 'estado', 'fecha', 'tecnologias', 'enlace', 'codigo', 'destacado', 'borrador'];
const OBLIGATORIAS = ['titulo', 'resumen', 'estado', 'fecha'];

const esSi = (v = '') => /^(si|sí|true)$/i.test(v);

export function leerFicha(texto, archivo) {
  const fallo = (motivo) => {
    throw new Error(`contenido/proyectos/${archivo}: ${motivo}`);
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
    if (!CLAVES.includes(clave)) fallo(`línea ${i + 1}: "${clave}" no existe. Valen: ${CLAVES.join(', ')}`);
    datos[clave] = linea.slice(dos + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
  }

  for (const clave of OBLIGATORIAS) if (!datos[clave]) fallo(`falta "${clave}"`);
  if (!Object.hasOwn(ESTADOS, datos.estado)) fallo(`estado "${datos.estado}" no vale. Usa: funciona, obras o plano`);

  const fecha = new Date(`${datos.fecha}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha) || Number.isNaN(fecha.valueOf()) || !fecha.toISOString().startsWith(datos.fecha)) {
    fallo(`fecha "${datos.fecha}" no vale. Escríbela como AAAA-MM-DD`);
  }

  // Nada de http: ni javascript:
  for (const clave of ['enlace', 'codigo']) {
    if (datos[clave] && !/^https:\/\/[^\s"'<>]+$/.test(datos[clave])) fallo(`"${clave}" debe empezar por https://`);
  }

  return {
    ...datos,
    tecnologias: (datos.tecnologias ?? '').split(',').map((t) => t.trim()).filter(Boolean),
    detalle: lineas.slice(fin + 1).map((l) => l.trim()).filter(Boolean),
    destacado: esSi(datos.destacado),
    borrador: esSi(datos.borrador),
  };
}

const letra = (i) => (i < 26 ? '' : letra(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26));

// Del más antiguo al más nuevo, que es el orden de las letras del plano.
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
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.slug.localeCompare(b.slug))
    .map((f, i) => ({ ...f, letra: letra(i) }));
}
