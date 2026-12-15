// Fondo de curvas de nivel y un lago.

const ANCHO = 1600;
const ALTO = 1000;
const PASO = 20;

// Semilla fija: el paisaje no cambia entre construcciones.
function azar(x, y) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ 0x5eed;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function ruido(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const s = (t) => t * t * (3 - 2 * t);
  const u = s(x - xi), v = s(y - yi);
  const a = azar(xi, yi) + (azar(xi + 1, yi) - azar(xi, yi)) * u;
  const b = azar(xi, yi + 1) + (azar(xi + 1, yi + 1) - azar(xi, yi + 1)) * u;
  return a + (b - a) * v;
}
const altura = (x, y) => ruido(x / 290, y / 290) * 0.75 + ruido(x / 120, y / 120) * 0.25;

// Marching squares, uniendo los tramos en líneas.
function curvas(nivel) {
  const tramos = [];
  for (let y = 0; y < ALTO; y += PASO) {
    for (let x = 0; x < ANCHO; x += PASO) {
      const esquinas = [[x, y], [x + PASO, y], [x + PASO, y + PASO], [x, y + PASO]];
      const valores = esquinas.map(([a, b]) => altura(a, b) - nivel);
      const cortes = [];
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        if (valores[i] > 0 === valores[j] > 0) continue;
        const t = valores[i] / (valores[i] - valores[j]);
        const [ax, ay] = esquinas[i], [bx, by] = esquinas[j];
        cortes.push([Math.round(ax + (bx - ax) * t), Math.round(ay + (by - ay) * t)]);
      }
      for (let i = 0; i + 1 < cortes.length; i += 2) tramos.push([cortes[i], cortes[i + 1]]);
    }
  }

  const id = (p) => `${p[0]},${p[1]}`;
  const vecinos = new Map();
  tramos.forEach((t, i) => t.forEach((p) => vecinos.set(id(p), [...(vecinos.get(id(p)) ?? []), i])));
  const usados = new Set();
  const lineas = [];
  tramos.forEach((t, i) => {
    if (usados.has(i)) return;
    usados.add(i);
    const linea = [...t];
    for (const alFinal of [true, false]) {
      for (;;) {
        const punta = alFinal ? linea.at(-1) : linea[0];
        const j = vecinos.get(id(punta)).find((k) => !usados.has(k));
        if (j === undefined) break;
        usados.add(j);
        const otro = id(tramos[j][0]) === id(punta) ? tramos[j][1] : tramos[j][0];
        if (alFinal) linea.push(otro);
        else linea.unshift(otro);
      }
    }
    lineas.push(linea);
  });
  return lineas;
}

function orilla(cx, cy, rx, ry) {
  const pts = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const k = 0.72 + ruido(Math.cos(a) * 1.7 + 9, Math.sin(a) * 1.7 + 9) * 0.6;
    pts.push([Math.round(cx + Math.cos(a) * rx * k), Math.round(cy + Math.sin(a) * ry * k)]);
  }
  return `M${pts.map((p) => p.join(' ')).join('L')}Z`;
}

export function dibujarTerreno({ linea = '#c6dbe6', lago: colorLago = '#4286b8' } = {}) {
  let niveles = '';
  for (let i = 0; i < 11; i++) {
    const d = curvas(0.2 + i * 0.06)
      .filter((l) => l.length > 3)
      .map((l) => `M${l.map((p) => p.join(' ')).join('L')}`)
      .join('');
    niveles += `<path d="${d}" stroke-opacity="${i % 4 === 3 ? 0.13 : 0.06}"/>`;
  }
  const lago = [1, 0.78, 0.56]
    .map((e, i) => `<path d="${orilla(190, 830, 250 * e, 170 * e)}" fill="${colorLago}" fill-opacity="${i ? 0.015 : 0.04}" stroke="${colorLago}" stroke-opacity="${0.24 - i * 0.07}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="${linea}">${niveles}${lago}</svg>`;
}
