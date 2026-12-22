// Los ocho faros, dibujados a partir de fotografías de cada edificio (consultadas en diciembre de 2026).
// Cada dibujo vive en su propio plano: el pie de la obra está en y = 300 y el centro en x = 200.
import { C as BASE, seed, R, rayos, mar, corte, p, ola } from './gubia.mjs';

/** Tintas minerales: solo para la piedra de las ilustraciones, no para la interfaz. */
export const C = { ...BASE, ocre: '#E2B172', ocreO: '#B06A35', gris: '#C9CEC0', cristal: '#CFE6EA', crema: '#F4D9AE', tintaS: '#37504F' };
const T = C.tinta;
/** Cuánto detalle se talla: 1 en grande; menos cuando el dibujo se va a ver pequeño. */
let detalle = 1;
export const conDetalle = (d, hacer) => { const antes = detalle; detalle = d; try { return hacer(); } finally { detalle = antes; } };
const n = (v) => +v.toFixed(1);

/** Polígono con contorno de tinta. */
const fig = (pts, fill, g = 2.4) =>
  `<path d="M${pts.map((q) => `${n(q[0])} ${n(q[1])}`).join('L')}Z" fill="${fill}" stroke="${T}" stroke-width="${g}" stroke-linejoin="round"/>`;
const caja = (x, y, w, h, fill, g) => fig([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, g);
const linea = (d, g = 1.8, color = T) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Ventana con recerco de piedra. arco = medio punto. */
function ventana(x, y, w, h, { marco = C.ocreO, hoja = T, arco = false } = {}) {
  const f = (a, b, c, d) => (arco ? `M${n(a)} ${n(b + d)}V${n(b + c / 2)}a${n(c / 2)} ${n(c / 2)} 0 0 1 ${n(c)} 0V${n(b + d)}Z` : `M${n(a)} ${n(b)}h${n(c)}v${n(d)}h${n(-c)}Z`);
  return (marco ? p(f(x - 1.8, y - 1.8, w + 3.6, h + 3.6), marco) : '') + p(f(x, y, w, h), hoja);
}

/** Fuste de base b y remate t, con luz por la izquierda y sombra tallada a la derecha. */
function fuste({ x, y, h, b, t = b, color = C.espuma, sombra = C.gris, talla = 'liso' }) {
  const yt = y - h;
  const w = (yy) => t + ((b - t) * (yy - yt)) / h;
  let o = fig([[x - b / 2, y], [x - t / 2, yt], [x + t / 2, yt], [x + b / 2, y]], color, 0);
  o += p(`M${n(x + b * 0.17)} ${y}L${n(x + t * 0.17)} ${n(yt)}H${n(x + t / 2)}L${n(x + b / 2)} ${y}Z`, sombra);
  let d = '';
  for (let yy = yt + 5, i = 0; yy < y - 3; yy += (talla === 'azulejo' ? 9 : 6) / detalle, i++) {
    const a = w(yy);
    d += corte(x + a * (0.5 - R(0.08, 0.2)), yy, x + a * 0.5, yy, 1.5);
    if (talla === 'azulejo') for (let xx = x - a * 0.44 + (i % 2) * 4.5; xx < x + a * 0.2; xx += 9) d += `M${n(xx)} ${n(yy)}l2.200 -1.400l2.200 1.400l-2.200 .1Z`;
  }
  o += p(d, T);
  return o + fig([[x - b / 2, y], [x - t / 2, yt], [x + t / 2, yt], [x + b / 2, y]], 'none');
}
const p2 = (x, y, h) => `M${n(x)} ${n(y)}h1.100v${h}h-1.100Z`;

/** Cuerpo octogonal: tres caras a la vista, cada una con su luz. */
function octogono({ x, y, h, b, t = b, caras = [C.ocre, C.ocre, C.ocreO], hilada = 8 }) {
  hilada /= detalle;
  const yt = y - h;
  const c = [-0.5, -0.24, 0.24, 0.5];
  let o = '';
  for (let i = 0; i < 3; i++) o += p(`M${n(x + b * c[i])} ${y}L${n(x + t * c[i])} ${n(yt)}H${n(x + t * c[i + 1])}L${n(x + b * c[i + 1])} ${y}Z`, caras[i]);
  let d = '';
  for (let yy = yt + hilada, k = 0; yy < y - 2; yy += hilada, k++) {
    const a = t + ((b - t) * (yy - yt)) / h;
    d += corte(x - a * 0.5, yy, x - a * 0.26, yy, 0.9) + corte(x - a * 0.23, yy, x + a * 0.23, yy, 0.9) + corte(x + a * 0.25, yy, x + a * 0.5, yy, 1.8);
    d += p2(x + a * (k % 2 ? -0.09 : 0.1), yy, hilada);
  }
  o += p(d, T) + linea(`M${n(x - b * 0.24)} ${y}L${n(x - t * 0.24)} ${n(yt)}M${n(x + b * 0.24)} ${y}L${n(x + t * 0.24)} ${n(yt)}`, 1.5);
  return o + fig([[x - b / 2, y], [x - t / 2, yt], [x + t / 2, yt], [x + b / 2, y]], 'none');
}

/** Barandilla de ancho w y alto h, apoyada en y. */
function baranda(x, y, w, h, color = T, g = 1.5) {
  const v = Math.max(4, Math.round(w / 8));
  let d = `M${n(x - w / 2)} ${n(y - h)}H${n(x + w / 2)}M${n(x - w / 2)} ${n(y - h / 2)}H${n(x + w / 2)}`;
  for (let i = 0; i <= v; i++) d += `M${n(x - w / 2 + (w * i) / v)} ${n(y)}v${n(-h)}`;
  return linea(d, g, color);
}

/** Linterna acristalada en rombos, con cúpula, bola y veleta. Devuelve también el foco de luz. */
function linterna({ x, y, w, h, cupula = C.gris, alto = w * 0.5, bola = 3.4, veleta = 16, rombos = 4, vuelo = 3 }) {
  let o = `<g class="luz">${p(`M${n(x - w / 2)} ${n(y)}h${n(w)}v${n(-h)}h${n(-w)}Z`, C.toxo)}</g>`;
  let d = '';
  for (let i = 0; i < rombos; i++) {
    const a = x - w / 2 + (w * i) / rombos, b = a + w / rombos;
    d += `M${n(a)} ${n(y)}L${n(b)} ${n(y - h)}M${n(b)} ${n(y)}L${n(a)} ${n(y - h)}`;
  }
  o += linea(d, 1.2) + fig([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], 'none', 2);
  const yc = y - h, r = w / 2 + vuelo;
  o += `<path d="M${n(x - r)} ${n(yc)}C${n(x - r)} ${n(yc - alto * 0.75)} ${n(x - r * 0.45)} ${n(yc - alto)} ${n(x)} ${n(yc - alto)}S${n(x + r)} ${n(yc - alto * 0.75)} ${n(x + r)} ${n(yc)}Z" fill="${cupula}" stroke="${T}" stroke-width="2.200" stroke-linejoin="round"/>`;
  o += p(`M${n(x + r * 0.2)} ${n(yc - 1)}Q${n(x + r * 0.5)} ${n(yc - alto * 0.55)} ${n(x + r * 0.22)} ${n(yc - alto * 0.93)}Q${n(x + r * 0.92)} ${n(yc - alto * 0.72)} ${n(x + r * 0.9)} ${n(yc - 1)}Z`, T);
  const yb = yc - alto - bola * 0.7;
  o += `<circle cx="${x}" cy="${n(yb)}" r="${bola}" fill="${cupula}" stroke="${T}" stroke-width="1.800"/>`;
  if (veleta) o += linea(`M${x} ${n(yb - bola)}v${-veleta}`, 1.6);
  return { svg: o, foco: [x, y - h / 2] };
}

const gaviota = (x, y, k, color = C.espuma) =>
  `<path d="M0 0C-7 -9 -17 -11 -26 -6C-17 -7 -9 -2 -4 5C-1 8 3 8 6 4C10 -4 18 -9 27 -8C18 -13 7 -10 0 0Z" transform="translate(${x} ${y}) scale(${k})" fill="${color}" stroke="${T}" stroke-width="1.500"/>`;

/** Contorno quebrado: parte cada lado y lo desplaza un poco. */
function quebrar(pts, paso = 13, amp = 3.4) {
  const o = [];
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    const l = Math.hypot(x1 - x0, y1 - y0), m = Math.max(1, Math.round(l / paso));
    o.push([x0, y0]);
    for (let k = 1; k < m; k++) {
      const t = k / m, a = R(-amp, amp);
      o.push([x0 + (x1 - x0) * t - ((y1 - y0) / l) * a, y0 + (y1 - y0) * t + ((x1 - x0) / l) * a]);
    }
  }
  return o;
}
const camino = (pts) => 'M' + pts.map((q) => `${n(q[0])} ${n(q[1])}`).join('L') + 'Z';

/**
 * Terreno. Con `bloque` sale peñasco de granito: piezas facetadas con luz arriba a la izquierda y grieta debajo.
 * Sin `bloque`, ladera de hierba y brezo.
 */
function pena(pts, { base, luz, grieta = T, bloque = 0, inclina = 0.35, hierba = 60, borde = true }) {
  bloque /= detalle; hierba = Math.round(hierba * detalle);
  const orden = quebrar(pts, bloque ? 12 : 22, bloque ? 4 : 1.6);
  const id = 'g' + Math.floor(R(1e5, 9e5)), d = camino(orden);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.min(Math.max(...ys), 420);
  let g = '';
  if (bloque) {
    for (let y = y0 - 6; y < y1; y += bloque * 0.62) {
      for (let x = x0 - R(0, bloque); x < x1; ) {
        const w = bloque * R(0.75, 1.7), h = bloque * R(0.7, 1.25), k = h * inclina * R(0.4, 1.3), yy = y + R(-4, 4);
        const q = [[x + k, yy], [x + w * 0.62 + k, yy - h * R(0.05, 0.25)], [x + w + k * 0.4, yy + h * 0.3], [x + w * 0.9, yy + h], [x + w * 0.2, yy + h * 1.05], [x - w * 0.04, yy + h * 0.5]];
        g += p(camino(q), base) + p(camino([q[0], q[1], [x + w * 0.55, yy + h * 0.42], [x + w * 0.24, yy + h * 0.62], q[5]]), luz) + `<path d="${camino(q)}" fill="none" stroke="${grieta}" stroke-width="${n(R(1.3, 2.6))}" stroke-linejoin="round"/>`;
        x += w * R(0.86, 1.05);
      }
    }
  } else {
    let a = '', b = '';
    for (let i = 0; i < hierba; i++) {
      const x = R(x0, x1), y = y0 + (y1 - y0) * R(), l = R(9, 22);
      a += corte(x, y, x + l * R(-0.5, 0.7), y - l, R(1.4, 2.8));
      if (i % 2) { const u = R(x0, x1), v = y0 + (y1 - y0) * R(); b += corte(u, v, u + R(-7, 9), v - R(8, 16), R(1.2, 2.2)); }
    }
    g = p(a, luz) + p(b, grieta);
  }
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${p(d, base)}<g clip-path="url(#${id})">${g}</g>` + (borde ? `<path d="${d}" fill="none" stroke="${T}" stroke-width="2.400" stroke-linejoin="round"/>` : '');
}

/** Agua del primer término, con cresta de espuma en vez de corte recto. */
function orilla(x0, x1, y, color) {
  let d = `M${x0} ${y + 6}`, e = '', x = x0;
  while (x < x1) { const w = R(26, 52), h = R(6, 12); d += `q${n(w * 0.5)} ${n(-h)} ${n(w)} 0`; e += `M${n(x)} ${y + 6}q${n(w * 0.5)} ${n(-h)} ${n(w)} 0q${n(-w * 0.5)} ${n(-h * 0.25)} ${n(-w)} 0Z`; x += w; }
  return p(`${d}V440H${x0}Z`, color) + p(e, C.espuma) + mar(x0, x1, y + 8, 440, color, C.espuma, 10);
}

/** Mata de toxo o brezo sobre el terreno. */
function matas(puntos, color) {
  let d = '';
  for (const [x, y, k] of puntos) for (let i = 0; i < 7; i++) d += corte(x + R(-3, 3), y, x + R(-13, 13) * k, y - R(8, 16) * k, 2 * k);
  return p(d, color);
}

export const FAROS = {
  // Casa larga de cubierta plana, torre octogonal de piedra en dos cuerpos y cúpula plateada.
  'faro-sisargas': {
    cielo: C.lima, rayo: C.espuma, agua: [376, 14, 384], escala: 0.92, sube: -52, centro: 200,
    pinta() {
      const r = pena([[2, 430], [16, 380], [10, 344], [34, 326], [44, 304], [62, 300], [344, 300], [360, 314], [384, 326], [378, 366], [398, 430]], { base: C.piedra, luz: C.granito, bloque: 44, inclina: 0.5 }) + pena([[40, 302], [62, 298], [344, 298], [364, 312], [330, 318], [300, 312], [262, 324], [220, 312], [180, 322], [130, 310], [92, 320]], { base: C.limaO, luz: C.lima, hierba: 60 }) + pena([[96, 352], [128, 338], [170, 350], [196, 372], [150, 384], [108, 376]], { base: C.limaO, luz: C.lima, hierba: 24 }) + pena([[252, 340], [296, 332], [322, 350], [300, 368], [262, 362]], { base: C.limaO, luz: C.lima, hierba: 20 });
      let o = octogono({ x: 176, y: 258, h: 40, b: 66, t: 60, caras: [C.granito, C.gris, C.piedra], hilada: 9 });
      o += ventana(170, 236, 8, 13, { marco: C.piedra });
      o += fig([[142, 218], [210, 218], [216, 209], [136, 209]], C.piedra) + baranda(176, 209, 78, 13);
      o += octogono({ x: 176, y: 209, h: 28, b: 50, t: 46, caras: [C.granito, C.gris, C.piedra], hilada: 9 });
      o += fig([[150, 181], [202, 181], [205, 175], [147, 175]], C.piedra) + baranda(176, 175, 54, 10);
      const l = linterna({ x: 176, y: 175, w: 38, h: 29, cupula: C.cristal, alto: 21, bola: 5, veleta: 22, rombos: 3 });
      o += l.svg;
      // cuerpo principal: medio en piedra, medio encalado
      o += caja(62, 258, 168, 42, C.gris) + p(`M164 259h65v40h-65Z`, C.espuma) + fig([[56, 259], [236, 259], [232, 249], [60, 249]], C.piedra);
      let d = ''; for (let i = 0; i < 26; i++) { const a = R(66, 154), b = R(264, 296); d += corte(a, b, a + R(6, 13), b, 1.3); }
      o += p(d, C.piedra);
      for (const x of [72, 92, 112, 137, 159, 183, 208]) o += ventana(x, 268, 8, 18, { marco: C.espuma });
      // anexo blanco de tejado bajo
      o += caja(236, 268, 88, 32, C.espuma) + fig([[230, 269], [330, 269], [312, 257], [240, 257]], C.percebe);
      o += ventana(252, 277, 12, 11, { marco: C.piedra }) + ventana(290, 277, 14, 11, { marco: C.piedra });
      return { roca: r, obra: o + gaviota(290, 178, 0.8) + gaviota(84, 196, 0.6), foco: l.foco };
    },
  },
  // Proa de granito, bloque con cornisa volada, fuste cilíndrico y disco bajo la linterna.
  'faro-punta-nariga': {
    cielo: C.toxo, rayo: C.espuma, agua: [348, -34, 444], escala: 0.77, sube: 14, centro: 198,
    pinta() {
      const r = pena([[-40, 430], [-30, 340], [0, 330], [14, 306], [44, 300], [60, 314], [84, 302], [130, 298], [290, 298], [312, 276], [348, 282], [366, 304], [396, 300], [440, 330], [450, 430]], { base: C.piedra, luz: C.espuma, bloque: 32, inclina: 0.7 });
      let o = fuste({ x: 196, y: 180, h: 126, b: 48, t: 45 });
      for (const y of [72, 104, 136]) o += ventana(208, y, 6, 6, { marco: null });
      const alta = o.length;
      o += caja(171, 74, 50, 8, C.espuma);
      // mirador abierto entre pilares, disco volado y linterna roja
      o += caja(176, 54, 40, 20, T) + [180, 189, 198, 207].map((x) => p(`M${x} 55h4v18h-4Z`, C.espuma)).join('');
      o += `<path d="M156 52C164 45 180 43 196 43S228 45 236 52C224 57 210 58 196 58S168 57 156 52Z" fill="${C.espuma}" stroke="${T}" stroke-width="2.400"/>` + p('M196 57.500C210 57.500 224 56.500 235 52C226 50 214 53 196 53Z', C.piedra);
      o += caja(181, 34, 30, 10, C.percebe);
      const l = linterna({ x: 196, y: 34, w: 24, h: 18, cupula: C.cristal, alto: 13, bola: 2.8, veleta: 12, rombos: 3 });
      o = `${o.slice(0, alta)}<g transform="translate(0 -26)">${o.slice(alta)}${l.svg}</g>`;
      // bloque
      o += caja(120, 196, 156, 64, C.granito) + p('M238 197h37v62h-37Z', C.gris);
      o += fig([[106, 180], [290, 180], [284, 197], [112, 197]], C.espuma);
      for (const x of [132, 156, 180, 204, 228, 254]) o += ventana(x, 204, 6, 6, { marco: null });
      o += ventana(242, 222, 24, 17, { marco: null }) + ventana(128, 226, 14, 12, { marco: null });
      // proa: dos muros que se juntan en arista
      o += fig([[148, 210], [98, 246], [92, 324], [134, 324]], C.espuma) + fig([[148, 210], [278, 248], [288, 324], [134, 324]], C.gris);
      let d = '';
      for (let i = 0; i < 7; i++) { const y = 240 + i * 11.5; d += corte(145 - i * 1.5, y - 10, 97 - i * 0.8, y + 14 - i * 2.4, 1.4) + corte(145 - i * 1.5, y - 10, 279 + i, y + 22 - i * 3.6, 1.4); }
      for (let i = 0; i < 22; i++) { const x = R(160, 272), y = R(254, 314); d += p2(x, y, 8); }
      o += p(d, T) + fig([[148, 210], [96, 247], [96, 256], [148, 220], [280, 258], [280, 248]], C.espuma, 2);
      o += linea('M281 262L326 294M281 253L326 285M296 264v10M311 274v10', 1.6);
      return { roca: r, obra: o + matas([[70, 322, 1], [308, 304, 1.1], [346, 316, 1]], C.limaO), foco: [l.foco[0], l.foco[1] - 26] };
    },
  },
  // Cilindro blanco con zócalo pardo, rampa hasta la puerta y las cruces de los percebeiros.
  'faro-roncudo': {
    cielo: C.mar, rayo: C.toxo, agua: [366, 28, 356], escala: 1, sube: -4, centro: 204,
    pinta() {
      const r = pena([[20, 430], [30, 356], [52, 334], [70, 326], [118, 326], [134, 306], [156, 298], [252, 298], [280, 312], [300, 336], [332, 348], [362, 380], [380, 430]], { base: C.tintaS, luz: C.piedra, bloque: 24, inclina: 0.6 });
      let o = fuste({ x: 204, y: 300, h: 156, b: 62, t: 58 });
      o += p('M173.500 262h61l.7 37h-62.400Z', C.ocre) + p('M215 262h19.500l.7 37h-20.200Z', C.ocreO) + linea('M173.500 262h61', 1.6) + linea('M173 300v-38M235 300v-38', 2.4);
      o += ventana(190, 268, 14, 31, { marco: C.ocre, hoja: C.ocreO }) + linea('M190 299v-31h14v31', 1.8);
      o += fig([[172, 144], [236, 144], [239, 136], [169, 136]], C.ocre) + p(corte(180, 146, 181, 166, 2) + corte(196, 146, 195, 158, 1.6) + corte(229, 146, 228, 172, 2), C.percebe);
      o += baranda(204, 136, 66, 12) + caja(184, 114, 40, 22, C.espuma) + p('M211 115h12v20h-12Z', C.gris) + ventana(192, 120, 9, 9, { marco: null }) + caja(181, 108, 46, 7, C.ocre);
      const l = linterna({ x: 204, y: 108, w: 13, h: 15, cupula: C.cristal, alto: 7, bola: 2.4, veleta: 8, rombos: 2, vuelo: 2 });
      o += l.svg;
      // rampa de hormigón entre dos pretiles
      o += fig([[180, 302], [222, 302], [236, 336], [232, 380], [140, 380], [160, 336]], C.piedra) + p(corte(176, 326, 220, 326, 1.5) + corte(168, 346, 226, 346, 1.7) + corte(160, 364, 228, 364, 1.9), T);
      o += linea('M180 302C178 326 162 340 142 380M222 302C224 322 238 336 233 380', 5.5, C.espuma);
      const cruz = (x, y, k) => fig([[-4, 0], [-3, -22], [-13, -22], [-13, -31], [-3, -31], [-3, -44], [4, -44], [4, -31], [14, -31], [14, -22], [4, -22], [5, 0]].map(([a, b]) => [x + a * k, y + b * k]), C.espuma, 1.8);
      o += cruz(106, 332, 1) + cruz(78, 334, 0.74);
      return { roca: r, obra: o + ola(296, 330, 0.62, C.espuma, C.mar), foco: l.foco };
    },
  },
  // Cilindro grueso alicatado, cornisa ocre, linterna mínima con placas solares y mástil. Sin casa.
  'faro-laxe': {
    cielo: C.lima, rayo: C.toxo, agua: [356, -34, 338], escala: 0.94, sube: -4, centro: 200,
    pinta() {
      const r = pena([[250, 430], [262, 330], [300, 336], [330, 352], [352, 384], [366, 430]], { base: C.piedra, luz: C.espuma, bloque: 22 }) + pena([[-40, 430], [-30, 350], [-14, 296], [6, 262], [28, 250], [70, 270], [128, 292], [176, 304], [240, 312], [292, 336], [312, 372], [330, 430]], { base: C.limaO, luz: C.lima, hierba: 170 });
      let o = fuste({ x: 200, y: 302, h: 182, b: 70, t: 66, talla: 'azulejo' });
      o += fig([[160, 308], [240, 308], [238, 298], [162, 298]], C.piedra) + ventana(203, 262, 17, 36, { marco: C.piedra, hoja: C.ocreO }) + linea('M203 298v-36h17v36M203 280h17', 1.8) + caja(196, 298, 32, 7, C.gris, 1.8);
      o += fig([[165, 120], [235, 120], [238, 110], [162, 110]], C.ocre) + baranda(200, 110, 76, 15);
      o += caja(182, 88, 40, 22, C.espuma) + p('M208 89h13v20h-13Z', C.gris) + ventana(190, 93, 11, 11, { marco: null });
      // placas solares
      o += fig([[172, 86], [230, 86], [226, 74], [168, 74]], C.marO) + linea('M182.500 74l4 12M197 74l4 12M211.500 74l4 12', 1.4, C.espuma);
      const l = linterna({ x: 199, y: 74, w: 13, h: 14, cupula: C.cristal, alto: 7, bola: 2.4, veleta: 0, rombos: 2, vuelo: 2 });
      o += l.svg + linea('M229 110V40M225 54h8M226 64h6', 2);
      const pedra = pena([[24, 262], [40, 240], [70, 236], [96, 256], [108, 284], [62, 280]], { base: C.piedra, luz: C.espuma, bloque: 24 });
      return { roca: r, obra: o + pedra + matas([[134, 300, 1], [116, 306, 1.2], [268, 330, 1.1], [300, 350, 1.2]], C.toxo), foco: l.foco };
    },
  },
  // Peñón anaranjado, torre octogonal de granito, túnel blanco de la escalera y casa de dos plantas.
  'faro-vilan': {
    cielo: C.mar, rayo: C.toxo, agua: [372, 0, 402], escala: 0.86, sube: 6, centro: 206,
    pinta() {
      const r = pena([[-14, 430], [4, 352], [30, 334], [40, 308], [70, 304], [80, 284], [88, 240], [106, 226], [112, 208], [140, 196], [166, 190], [236, 186], [262, 200], [276, 230], [306, 262], [330, 300], [372, 330], [400, 430]], { base: C.ocreO, luz: C.ocre, bloque: 30, inclina: 0.9 });
      let o = octogono({ x: 202, y: 190, h: 14, b: 50, t: 48 }) + octogono({ x: 202, y: 176, h: 112, b: 44, t: 33 });
      for (const y of [84, 106, 128, 150]) o += ventana(199, y, 5.500, 7, { marco: C.ocre });
      o += fig([[185, 64], [219, 64], [226, 54], [178, 54]], C.ocreO) + p([0, 1, 2, 3, 4, 5].map((i) => p2(184 + i * 6.6, 56, 6)).join(''), T);
      o += caja(188, 38, 28, 16, C.percebe) + baranda(202, 54, 48, 9, C.percebe, 1.9);
      const l = linterna({ x: 202, y: 38, w: 26, h: 23, cupula: C.cristal, alto: 15, bola: 3, veleta: 12, rombos: 3 });
      o += l.svg;
      // caseta de la izquierda
      o += caja(122, 172, 28, 30, C.granito) + caja(119, 168, 34, 5, C.espuma) + ventana(128, 178, 6, 5, { marco: null }) + ventana(139, 178, 6, 5, { marco: null });
      // túnel de la escalera
      o += `<path d="M226 192V180H254C266 182 272 196 280 212L312 262L296 270L266 220C258 206 254 194 246 193Z" fill="${C.espuma}" stroke="${T}" stroke-width="2.400" stroke-linejoin="round"/>` + p('M252 193C260 198 264 210 270 220L296 268L303 266L272 214C266 202 262 190 252 189Z', C.gris);
      // edificio de los torreros
      o += caja(238, 266, 118, 52, C.espuma) + p('M330 267h25v50h-25Z', C.gris) + fig([[232, 266], [362, 266], [358, 257], [236, 257]], C.espuma) + p('M238 266h118v3.500h-118ZM238 290h118v3.500h-118ZM238 266h4v52h-4ZM352 266h4v52h-4Z', C.ocreO);
      for (const x of [250, 271, 293, 315, 336]) o += ventana(x, 274, 7, 11, { hoja: T });
      for (const x of [250, 271, 315, 336]) o += ventana(x, 301, 7, 11, { arco: true });
      o += ventana(291, 298, 11, 20, { arco: true, hoja: C.percebe });
      const delante = pena([[176, 430], [190, 342], [226, 320], [280, 317], [360, 317], [384, 332], [400, 352], [414, 430]], { base: C.limaO, luz: C.lima, hierba: 70 });
      return { roca: r, obra: o + delante, foco: l.foco };
    },
  },
  // Torre baja y ancha en dos cuerpos, cada uno con su cornisa y su barandilla, y mástil arriba.
  'faro-muxia': {
    cielo: C.toxo, rayo: C.percebe, agua: [340, -12, 412], escala: 0.94, sube: 0, centro: 198,
    pinta() {
      // cabo Vilán al fondo, al otro lado de la ría
      let o = fig([[292, 292], [304, 280], [312, 276], [320, 279], [336, 284], [376, 292]], C.ocreO, 1.4) + p('M312 277v-9h3v9Z', T);
      const r = pena([[-20, 430], [-10, 332], [40, 324], [70, 308], [118, 305], [140, 298], [256, 298], [288, 306], [330, 304], [352, 316], [410, 324], [420, 430]], { base: C.ocre, luz: C.crema, grieta: C.ocreO, bloque: 38, inclina: 0.2 });
      o += octogono({ x: 192, y: 300, h: 8, b: 96, t: 92, caras: [C.granito, C.granito, C.gris], hilada: 20 });
      o += fuste({ x: 192, y: 292, h: 130, b: 82, t: 63 }) + linea('M176 292L179 162M212 292L207 162', 1.4);
      const alta = o.length;
      o += fig([[160, 186], [224, 186], [234, 172], [150, 172]], C.espuma) + p('M206 185h17l9 -12h-22Z', C.gris) + baranda(192, 172, 82, 17);
      o += fuste({ x: 192, y: 172, h: 42, b: 48, t: 46 }) + ventana(206, 146, 8, 26, { marco: null, hoja: C.ocreO });
      o += fig([[168, 130], [216, 130], [223, 121], [161, 121]], C.espuma) + p('M203 129h12l7 -7h-16Z', C.gris) + baranda(192, 121, 60, 16);
      o += p(corte(172, 131, 173, 152, 2.6) + corte(181, 131, 180, 142, 1.8) + corte(199, 131, 200, 146, 2) + corte(164, 187, 166, 212, 2.8) + corte(206, 187, 205, 206, 2) + corte(218, 187, 219, 222, 2.6), C.percebe);
      const l = linterna({ x: 192, y: 121, w: 13, h: 17, cupula: C.espuma, alto: 7, bola: 2.4, veleta: 0, rombos: 2, vuelo: 2 });
      o = `${o.slice(0, alta)}<g transform="translate(0 -24)">${o.slice(alta)}${l.svg}${linea('M183 121V54M179 66h8', 2)}</g>`;
      // armario adosado y escala de gato
      o += caja(230, 262, 20, 38, C.espuma) + p('M241 263h8v36h-8Z', C.gris) + fig([[227, 262], [253, 262], [240, 252]], C.espuma);
      o += linea('M236 176V250M242 176V250' + Array.from({ length: 11 }, (_, i) => `M236 ${182 + i * 6.5}h6`).join(''), 1.4);
      return { roca: r, obra: o, foco: [l.foco[0], l.foco[1] - 24] };
    },
  },
  // Torre blanca de doble balcón junto a la casa antigua, que conserva su linterna en el tejado.
  'faro-tourinan': {
    cielo: C.lima, rayo: C.espuma, agua: [352, -8, 424], escala: 0.88, sube: 0, centro: 214,
    pinta() {
      const r = pena([[-20, 430], [-10, 372], [14, 344], [40, 320], [62, 306], [170, 306], [200, 430]], { base: C.piedra, luz: C.espuma, bloque: 26, inclina: 0.6 }) + pena([[50, 430], [92, 346], [124, 318], [190, 308], [396, 306], [420, 316], [440, 430]], { base: C.limaO, luz: C.lima, hierba: 140 });
      // casa: cubierta a cuatro aguas con la linterna vieja encima
      let o = caja(200, 262, 178, 42, C.espuma) + p('M336 263h41v40h-41Z', C.gris) + p('M200 296h178v8h-178ZM200 262h5v42h-5ZM332 262h5v42h-5ZM373 262h5v42h-5Z', C.ocre) + linea('M200 296h178', 1.2);
      for (const x of [220, 262, 304]) o += ventana(x, 272, 11, 18, { marco: C.ocre, arco: true });
      o += ventana(346, 273, 7, 16, { marco: C.ocre, arco: true }) + ventana(360, 273, 7, 30, { marco: C.ocre, arco: true });
      o += fig([[190, 262], [388, 262], [306, 228], [266, 228]], C.ocreO);
      let d = ''; for (let i = 0; i < 40; i++) { const y = R(232, 259), a = (y - 228) / 34, x = R(266 - 70 * a, 300 + 74 * a); d += corte(x, y, x + 8, y, 1.5); }
      o += p(d, T) + linea('M306 228L334 262', 1.8) + caja(208, 240, 8, 14, C.espuma, 1.8);
      o += caja(268, 219, 36, 9, C.piedra) + caja(272, 204, 28, 15, C.espuma) + p('M289 205h10v13h-10Z', C.gris);
      o += p('M274 204h24v-16h-24Z', C.cristal) + linea('M274 204v-16h24v16M282 204v-16M290 204v-16', 1.6) + fig([[269, 188], [303, 188], [294, 178], [278, 178]], C.ocreO, 2) + linea('M286 178v-9', 3);
      // plataforma y torre
      o += fig([[62, 320], [66, 300], [176, 300], [176, 304], [186, 304], [186, 309], [196, 309], [196, 320]], C.piedra) + baranda(82, 300, 30, 11, C.espuma, 1.6);
      o += fuste({ x: 122, y: 300, h: 122, b: 44, t: 42 });
      o += ventana(130, 204, 8, 6, { marco: null }) + ventana(130, 242, 8, 6, { marco: null });
      o += caja(134, 266, 20, 34, C.espuma) + ventana(139, 272, 9, 28, { marco: null, hoja: C.ocreO });
      const balcon = (y) => fig([[101, y + 8], [143, y + 8], [156, y], [88, y]], C.espuma) + p(`M130 ${y + 7}h13l11 -6h-19Z`, C.gris) + baranda(122, y, 68, 16);
      o += fuste({ x: 122, y: 170, h: 24, b: 40, t: 40 }) + ventana(127, 150, 8, 20, { marco: null, hoja: C.ocreO }) + balcon(170);
      o += fuste({ x: 122, y: 138, h: 12, b: 38, t: 36 }) + balcon(138);
      const l = linterna({ x: 122, y: 126, w: 32, h: 20, cupula: T, alto: 12, bola: 4, veleta: 22, rombos: 4 });
      return { roca: r, obra: o + l.svg + matas([[40, 338, 1], [214, 322, 1], [262, 326, 1.2], [340, 322, 1]], C.toxo), foco: l.foco };
    },
  },
  // Torre octogonal de granito con cornisa encalada, casa pegada y muro de piedra con las juntas blancas.
  'faro-fisterra': {
    cielo: C.marO, rayo: C.toxo, agua: [366, 12, 400], escala: 0.95, sube: 0, centro: 210,
    pinta() {
      const r = pena([[-10, 430], [14, 362], [40, 330], [84, 306], [330, 306], [362, 322], [392, 352], [420, 430]], { base: C.piedra, luz: C.espuma, bloque: 28, inclina: 0.6 });
      // casa: cuerpo alto pegado a la torre y ala baja
      let o = caja(92, 226, 40, 78, C.espuma) + p('M92 226h5v78h-5Z', C.ocreO) + fig([[86, 226], [134, 226], [134, 217], [89, 217]], C.ocreO) + ventana(106, 238, 9, 15) + ventana(106, 270, 9, 15);
      o += caja(188, 190, 80, 114, C.espuma) + fig([[186, 190], [275, 190], [271, 180], [186, 180]], C.ocreO) + p('M263 191h5v112h-5ZM190 240h74v4h-74Z', C.ocreO);
      o += caja(268, 222, 64, 82, C.espuma) + p('M306 223h25v80h-25Z', C.gris) + fig([[266, 222], [339, 222], [335, 213], [266, 213]], C.ocreO) + p('M327 223h5v80h-5Z', C.ocreO);
      for (const x of [214, 240]) o += ventana(x, 206, 11, 19, { hoja: C.marO }) + ventana(x, 256, 11, 19, { hoja: C.marO });
      for (const x of [280, 310]) o += ventana(x, 236, 10, 18, { hoja: C.marO });
      o += caja(249, 164, 9, 16, C.percebe, 2);
      // torre
      o += octogono({ x: 158, y: 304, h: 152, b: 90, t: 86, hilada: 10 }) + ventana(152, 238, 11, 19, { marco: C.espuma });
      const alta = o.length;
      o += fig([[113, 126], [203, 126], [209, 119], [209, 107], [107, 107], [107, 119]], C.espuma) + p('M180 125h22l6 -6v-11h-28Z', C.gris) + linea('M138 108v11l1 7M178 108v11l-1 7', 1.4);
      o += fig([[130, 108], [186, 108], [190, 99], [126, 99]], C.percebe) + baranda(158, 99, 68, 13);
      const l = linterna({ x: 158, y: 99, w: 40, h: 29, cupula: C.gris, alto: 24, bola: 5, veleta: 12, rombos: 4, vuelo: 2 });
      o = `${o.slice(0, alta)}<g transform="translate(0 26)">${o.slice(alta)}${l.svg}${linea('M130 99V32M124 36l6 -5l6 5M188 99V38M182 42l6 -5l6 5', 1.9, C.espuma)}</g>`;
      // muro encalado con mampuestos a la vista
      o += fig([[96, 292], [336, 274], [352, 326], [92, 326]], C.espuma);
      // mampuestos irregulares, con la junta blanca entre ellos
      for (let f = 0; f < 3; f++) for (let x = 100 + f * 5; x < 336; ) {
        const w = R(15, 27), y = 293 + f * 11.5 - ((x - 96) / 240) * 15 * (1 - f * 0.4), h = 9.2;
        if (x + w < 341 + f * 4) o += p(camino([[x + R(0, 3), y + R(0, 2)], [x + w * 0.5, y - R(0, 1.4)], [x + w - 3 - R(0, 2), y + R(0, 1.6)], [x + w - 2.6, y + h * 0.6], [x + w - 5 - R(0, 3), y + h - 0.8], [x + R(2, 5), y + h], [x - 0.4, y + h * 0.55]]), R() < 0.35 ? C.ocreO : C.ocre);
        x += w;
      }
      const hierba = pena([[-10, 430], [20, 350], [70, 330], [130, 322], [352, 324], [380, 340], [360, 372], [300, 384], [240, 372], [150, 392], [90, 376], [40, 400]], { base: C.limaO, luz: C.lima, hierba: 130 });
      return { roca: r, obra: o + hierba, foco: [l.foco[0], l.foco[1] + 26] };
    },
  },
};

const semilla = (id) => (4242 + ([...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) % 99991)) & 0x7fffffff || 9;

/** Sello circular de un faro, con rótulo en el anillo o sin él. */
export function sello(id, { nombre = '', pie = '', anillo = true, talla = 0.8 } = {}) {
  const F = FAROS[id];
  seed(semilla(id));
  const { roca: suelo, obra, foco } = conDetalle(talla, () => F.pinta());
  const k = F.escala * (anillo ? 0.92 : 1.12), y0 = 296 + F.sube + (anillo ? 0 : 14);
  const foc = [200 + (foco[0] - F.centro) * k, y0 + (foco[1] - 300) * k];
  const c = `c-${id}${anillo ? '' : '-s'}`;
  const borde = F.cielo === C.marO ? C.toxo : F.cielo === C.mar ? C.cristal : F.cielo;
  const letras = anillo
    ? `<circle cx="200" cy="200" r="190" fill="none" stroke="${borde}" stroke-width="2.500" stroke-dasharray="1 7" stroke-linecap="round"/><path id="a-${id}" d="M38 200A162 162 0 0 1 362 200" fill="none"/><path id="b-${id}" d="M20 200A180 180 0 0 0 380 200" fill="none"/><text class="sello-t" text-anchor="middle"><textPath href="#a-${id}" startOffset="50%">${nombre}</textPath></text><text class="sello-t sello-p" text-anchor="middle"><textPath href="#b-${id}" startOffset="50%">${pie}</textPath></text>`
    : '';
  const agua = F.cielo === C.mar ? C.marO : C.mar;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" class="sello"><clipPath id="${c}"><circle cx="200" cy="200" r="${anillo ? 152 : 186}"/></clipPath><circle cx="200" cy="200" r="198" fill="${T}"/>${letras}<g clip-path="url(#${c})"><path d="M0 0H400V400H0Z" fill="${F.cielo}"/><g class="rayos">${rayos(foc[0], foc[1], 34, 340, 42, F.rayo)}</g>${mar(-40, 440, 262, 420, agua, C.espuma, 11)}<g transform="translate(200 ${y0}) scale(${n(k * 100) / 100}) translate(${-F.centro} -300)">${suelo}${obra}</g>${orilla(-40, 440, 340, agua)}</g></svg>`;
}

/** Faro suelto, cortado por su línea de agua y con espuma al pie. Para componer panoramas. */
export function islote(id, { x, y, k, talla = 0.6, agua = C.mar }) {
  const F = FAROS[id], [ya, x0, x1] = F.agua, c = `i-${id}-${Math.floor(R(1e4, 9e4))}`;
  const { roca: suelo, obra } = conDetalle(talla, () => F.pinta());
  let e = '', s = '';
  for (let a = x0 - 22; a < x1 + 8; ) { const w = R(24, 54), h = R(9, 17); e += `M${n(a)} ${ya + 5}q${n(w / 2)} ${n(-h)} ${n(w)} 0q${n(-w / 2)} ${n(-h * 0.2)} ${n(-w)} 0Z`; s += corte(a - 6, ya + 15, a + w * 0.8, ya + 15, 3.4); a += w * 0.86; }
  return `<g class="faro" data-faro="${id}" transform="translate(${x} ${y}) scale(${k}) translate(${-F.centro} -300)"><clipPath id="${c}"><path d="M-200 -200H700V${ya}H-200Z"/></clipPath><g clip-path="url(#${c})">${suelo}${obra}</g>${p(e + s, C.espuma)}</g>`;
}

/** Escena apaisada de un faro (800 × 450), para cuando no hay foto libre. */
export function escena(id) {
  const F = FAROS[id];
  seed(semilla(id));
  const { roca: suelo, obra, foco } = conDetalle(0.8, () => F.pinta());
  const k = F.escala * 1.24, y0 = 338 + F.sube * 1.3, agua = F.cielo === C.mar ? C.marO : C.mar;
  const foc = [400 + (foco[0] - F.centro) * k, y0 + (foco[1] - 300) * k];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><path d="M0 0H800V450H0Z" fill="${F.cielo}"/>${rayos(foc[0], foc[1], 40, 620, 52, F.rayo)}${mar(-40, 840, 300, 450, agua, C.espuma, 12)}<g transform="translate(400 ${n(y0)}) scale(${n(k * 100) / 100}) translate(${-F.centro} -300)">${suelo}${obra}</g><g transform="translate(0 58)">${orilla(-40, 840, 340, agua)}</g></svg>`;
}
