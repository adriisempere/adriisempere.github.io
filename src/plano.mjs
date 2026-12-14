// Fortaleza abaluartada en planta: un baluarte por servicio y un edificio por proyecto.
import { ESTADOS } from './contenido.mjs';
import { esc } from './html.mjs';

const C = 500; // centro del lienzo de 1000 × 1000
const S = 228; // medio lado de la muralla
const F = 106; // cuánto se mete el flanco desde la esquina
const H = 50; // largo del flanco
const P = 128; // cuánto sobresale la punta

// Un cuarto del trazado (arriba a la derecha); los otros tres son giros de 90°.
const CUARTO = [[S - F, -S], [S - F + 6, -S - H], [S + P, -S - P], [S + H, -S + F - 6], [S, -S + F]];
const girar = ([x, y], n) => (n % 4 === 0 ? [x, y] : girar([-y, x], n - 1));
const n1 = (v) => Math.round(v * 10) / 10;
const puntos = (lista) => lista.map(([x, y]) => `${n1(C + x)} ${n1(C + y)}`).join('L');
const camino = (lista) => `M${puntos(lista)}Z`;

const TRAZA = camino([0, 1, 2, 3].flatMap((n) => CUARTO.map((p) => girar(p, n))));
const REVELLINES = [0, 1, 2, 3].map((n) =>
  camino([[-66, -S - 50], [0, -S - 116], [66, -S - 50], [0, -S - 62]].map((p) => girar(p, n))),
);

const CUADRANTE = [3, 0, 1, 2];
const GIRO_ROTULO = [45, -45, 45, -45];

export function baluarte(n) {
  return camino([...CUARTO, [S, -S]].map((p) => girar(p, n)));
}

export function iconoBaluarte(indice) {
  const n = CUADRANTE[indice];
  const [x, y] = girar([S + 12, -S - 12], n);
  return `<svg class="icono" viewBox="${C + x - 135} ${C + y - 135} 270 270" aria-hidden="true"><path d="${baluarte(n)}"/></svg>`;
}

function baluartes(servicios) {
  return servicios
    .map((s, i) => {
      const n = CUADRANTE[i];
      const [x, y] = girar([S + 26, -S - 26], n).map((v) => n1(C + v));
      return `<a class="baluarte" href="#servicio-${esc(s.id)}" aria-label="Servicio: ${esc(s.nombre)}"><path d="${baluarte(n)}"/><text x="${x}" y="${y}" transform="rotate(${GIRO_ROTULO[n]} ${x} ${y})">${esc(s.rotulo)}</text></a>`;
    })
    .join('');
}

// Solares desde la puerta, en anillos y en el sentido del reloj.
function solares(total) {
  let k = 3;
  while (k * k - (k % 2 ? 1 : 4) < total) k++;
  const lado = 336 / k;
  const lista = [];
  for (let f = 0; f < k; f++) {
    for (let c = 0; c < k; c++) {
      const x = (c - (k - 1) / 2) * lado;
      const y = (f - (k - 1) / 2) * lado;
      const centro = Math.max(Math.abs(x), Math.abs(y)) < (k % 2 ? 0.1 : lado * 0.6);
      if (!centro) lista.push({ x, y, anillo: Math.max(Math.abs(x), Math.abs(y)), giro: (Math.atan2(y, x) - Math.PI / 2 + Math.PI * 4) % (Math.PI * 2) });
    }
  }
  lista.sort((a, b) => Math.round(a.anillo - b.anillo) || a.giro - b.giro);
  return { lista, lado, centro: k % 2 ? lado : lado * 2 };
}

const PLANTAS = [
  'M-1-.72H1V.72H-1Z',
  'M-1-1H1V1H-1ZM-.45-.45V.45H.45V-.45Z',
  'M-1-1H.1V.1H1V1H-1Z',
  'M-1-.9H1V-.2H-1ZM-1 .2H1V.9H-1Z',
  'M-.55-1H.55L1-.55V.55L.55 1H-.55L-1 .55V-.55Z',
];
// Con transform se agrandaría también el rayado.
const escalar = (d, r) => d.replace(/-?\d*\.?\d+/g, (v) => n1(v * r));
const huella = (texto) => [...texto].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function edificio(p, x, y, r) {
  const k = n1(Math.min(18, r * 0.6));
  const planta = PLANTAS[huella(p.slug) % PLANTAS.length];
  return (
    `<a class="edificio ${p.estado}" href="#p-${p.slug}" data-p="${p.slug}" aria-label="${p.letra}. ${esc(p.titulo)}: ${ESTADOS[p.estado].toLowerCase()}">` +
    `<g transform="translate(${n1(C + x)} ${n1(C + y)})">` +
    `<path class="forma" d="${escalar(planta, r)}" fill-rule="evenodd"/>` +
    `<circle r="${k}"/><text y="1" font-size="${n1(k * (p.letra.length > 1 ? 1.15 : 1.45))}">${p.letra}</text></g></a>`
  );
}

function plaza(proyectos) {
  const { lista, lado, centro } = solares(proyectos.length);
  const r = lado * 0.37;
  const obras = lista
    .map((s, i) =>
      proyectos[i]
        ? edificio(proyectos[i], s.x, s.y, r)
        : `<rect class="solar" x="${n1(C + s.x - r)}" y="${n1(C + s.y - r)}" width="${n1(r * 2)}" height="${n1(r * 2)}"/>`,
    )
    .join('');
  const q = centro * 0.3;
  const m = q * 0.2;
  const rosa =
    `<g class="rosa" transform="translate(${C} ${C})">` +
    `<circle r="${n1(q * 0.72)}"/>` +
    `<path d="M0 ${n1(-q * 1.2)}L${n1(m)} ${n1(-m)}L${n1(q)} 0L${n1(m)} ${n1(m)}L0 ${n1(q)}L${n1(-m)} ${n1(m)}L${n1(-q)} 0L${n1(-m)} ${n1(-m)}Z"/></g>`;
  return rosa + obras;
}

const rayado = (id, clase) =>
  `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="fondo-obra" width="8" height="8"/><rect class="${clase}" width="2.5" height="8"/></pattern>`;

const foso = (ancho, revellin) =>
  `<path d="${TRAZA}" stroke-width="${ancho}"/>` + REVELLINES.map((d) => `<path d="${d}" stroke-width="${revellin}"/>`).join('');

export function dibujarPlano(proyectos, servicios) {
  return (
    `<svg class="fortaleza" viewBox="60 60 880 938" role="group" aria-label="Plano de una fortaleza: los baluartes llevan a los servicios y los edificios a los proyectos">` +
    `<defs>${rayado('rayas-obra', 'raya-obra')}</defs>` +
    `<path class="glacis-borde" d="${TRAZA}"/><path class="glacis" d="${TRAZA}"/>` +
    `<g class="foso-borde">${foso(76, 48)}</g><g class="foso">${foso(72, 44)}</g>` +
    REVELLINES.map((d) => `<path class="revellin" d="${d}"/>`).join('') +
    // Puente de la puerta al revellín y camino de salida hasta el rótulo.
    `<a class="puerta" href="#contacto" aria-label="Contacto"><path class="camino" d="M${C} ${C + S}V${C + S + 62}M${C} ${C + S + 116}V934"/>` +
    `<rect x="${C - 105}" y="934" width="210" height="56" rx="3"/><text x="${C}" y="963">Contacto</text></a>` +
    `<path class="suelo" d="${TRAZA}"/>` +
    baluartes(servicios) +
    `<path class="muralla" d="${TRAZA}"/><path class="cordon" d="${TRAZA}" pathLength="1"/>` +
    // Dos torreones flanquean la puerta.
    [-21, 9].map((x) => `<rect class="puente" x="${C + x}" y="${C + S - 13}" width="12" height="26"/>`).join('') +
    plaza(proyectos) +
    `</svg>`
  );
}

export function clave(p) {
  return `<svg class="clave ${p.estado}" viewBox="-22 -22 44 44" aria-hidden="true"><path class="forma" d="${escalar(PLANTAS[huella(p.slug) % PLANTAS.length], 20)}" fill-rule="evenodd"/><circle r="11"/><text y="1">${p.letra}</text></svg>`;
}

export const MARCA = TRAZA;
