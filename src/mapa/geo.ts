// Cálculos y dibujo compartidos entre el servidor (HTML sin JavaScript) y el navegador.
import type { Servicio } from './servicio';
export interface Traza { n: number; km: number; sube: number; baja: number; max: number; linea: [number, number, number][]; perfil: [number, number][] }
export interface FotoMapa { src: string; alt: string; autor: string; licencia: string; licenciaUrl?: string; origen: string; nota?: string }
export interface Punto { id: string; nombre: string; tipo: string; clase: 'faro' | 'lugar' | 'historia' | 'cabo' | 'pueblo' | 'servicio'; etapa: number; /** etapas de un pueblo, que puede ser final de una y principio de otra */ etapas?: number[]; coords: [number, number]; texto?: string; url?: string; ms?: number[]; /** Datos sueltos que salen como etiquetas en la ficha. */ datos?: string[]; aviso?: string; fotos?: FotoMapa[]; servicio?: Servicio }
export type Lamina = [x: number, y: number, ancho: number, alto: number];

export const mercator = ([lon, lat]: number[]): [number, number] => [(lon + 180) / 360, (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2];
export const n1 = (v: number) => v.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const n0 = (v: number) => Math.round(v).toLocaleString('es-ES');
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** El Camiño entero como una sola traza (n = 0). */
export function unir(t: Traza[]): Traza {
  let km = 0;
  const r: Traza = { n: 0, km: 0, sube: 0, baja: 0, max: 0, linea: [], perfil: [] };
  for (const e of t) {
    r.linea.push(...e.linea.map(([x, y, m]) => [x, y, m + km * 1000] as [number, number, number]));
    r.perfil.push(...e.perfil.filter((_, i) => i % 3 === 0).map(([k, a]) => [k + km, a] as [number, number]));
    km += e.km; r.sube += e.sube; r.baja += e.baja; r.max = Math.max(r.max, e.max);
  }
  r.km = km;
  return r;
}
const buscar = <T,>(a: T[], v: number, f: (x: T) => number) => { let i = 1, j = a.length - 1; while (i < j) { const h = (i + j) >> 1; if (f(a[h]) < v) i = h + 1; else j = h; } return i; };
/** Coordenadas a `m` metros del inicio. */
export function enTraza(t: Traza, m: number): [number, number] {
  const l = t.linea, i = buscar(l, m, (p) => p[2]), a = l[i - 1], b = l[i], k = Math.max(0, Math.min(1, (m - a[2]) / (b[2] - a[2] || 1)));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
export function altura(t: Traza, m: number) {
  const p = t.perfil, km = m / 1000, i = buscar(p, km, (q) => q[0]), a = p[i - 1], b = p[i], k = Math.max(0, Math.min(1, (km - a[0]) / (b[0] - a[0] || 1)));
  return a[1] + (b[1] - a[1]) * k;
}
/** Metros de la traza más cercanos a un punto, y a qué distancia queda. */
export function cerca(t: Traza, [lon, lat]: number[]) {
  const kx = 111320 * Math.cos((lat * Math.PI) / 180), ky = 110574;
  let d = Infinity, m = 0;
  for (const [x, y, s] of t.linea) { const q = Math.hypot((x - lon) * kx, (y - lat) * ky); if (q < d) { d = q; m = s; } }
  return { d, m };
}

/* ---------- perfil ---------- */
export const techo = (t: Traza) => Math.max(100, Math.ceil((t.max * 1.04) / 50) * 50);
export function areaPerfil(t: Traza) {
  const h = techo(t), fin = t.perfil.at(-1)![0];
  return `M0 100L${t.perfil.map(([k, a]) => `${((k / fin) * 1000).toFixed(1)} ${(100 - (a / h) * 100).toFixed(1)}`).join('L')}L1000 100Z`;
}
export function ejePerfil(t: Traza, puntos: Punto[], trazas: Traza[]) {
  const h = techo(t);
  let o = [h, h / 2].map((a) => `<i class="alt" style="bottom:${(a / h) * 100}%"><b>${a} m</b></i>`).join('');
  if (t.n) for (let k = 5; k < t.km - 1; k += 5) o += `<i class="km" style="left:${(k / t.km) * 100}%">${k}<span class="km-u"> km</span></i>`;
  else { let s = 0; for (const e of trazas) { o += `<i class="km corte" style="left:${(s / t.km) * 100}%;width:${(e.km / t.km) * 100}%">${e.n}</i>`; s += e.km; } }
  if (t.n) for (const p of puntos) if (p.clase === 'faro') { const { d, m } = cerca(t, p.coords); if (d < 700) o += `<i class="hito${m / 1000 / t.km > 0.72 ? ' izq' : ''}" style="left:${(m / 10 / t.km).toFixed(2)}%"><b>${esc(p.nombre)}</b></i>`; }
  return o;
}

/* ---------- marcas y lámina estática ---------- */
export const TIPO: Record<string, string> = { faro: 'Faro', playa: 'Playa', acantilado: 'Acantilado', mirador: 'Mirador', roca: 'Rocas', rio: 'Río', ave: 'Aves', puerto: 'Puerto', aldea: 'Aldea', arqueologia: 'Arqueología', historia: 'Historia', inicio: 'Cambio de etapa', pueblo: 'Servicios' };
export const interiorMarca = (p: Punto) => p.clase === 'pueblo' ? `<span class="cartel"></span><span class="nombre">${esc(p.nombre)}</span>` : p.clase === 'cabo' ? `<span class="nombre">${esc(p.nombre)}</span>`
  : `<span class="disco">${p.ms ? '<span class="destello"></span>' : ''}<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#mapa-${p.tipo}"/></svg></span><span class="nombre">${esc(p.nombre)}</span>`;
/** Entre puntos muy juntos, el que de verdad queda bajo el dedo. Con el teclado no hay duda: es el que tiene el foco. */
export const bajoElDedo = (e: MouseEvent, el: HTMLElement, todas: Iterable<HTMLElement>) => {
  if (!e.detail) return el;
  const lejos = (x: HTMLElement) => { const r = (x.querySelector('.cartel') ?? x).getBoundingClientRect(); return r.width ? Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY) : Infinity; };
  return [...todas].reduce((a, b) => (lejos(b) < lejos(a) ? b : a), el);
};
export const verPunto = (p: Punto, n: number) => p.clase === 'cabo' ? (n ? p.etapa === n || p.etapa === n + 1 : p.etapa === 1 || p.etapa === 9) : !n || (p.etapas ? p.etapas.includes(n) : p.etapa === n);

/** Sitio de unas coordenadas en la lámina, en porcentaje. */
export const enLamina = ([x0, y0, w, h]: Lamina, c: number[]) => { const [x, y] = mercator(c); return [((x - x0) / w) * 100, ((y - y0) / h) * 100]; };
export function laminaHTML(n: number, t: Traza, trazas: Traza[], puntos: Punto[], caja: Lamina, base: string) {
  const pc = (c: number[]) => enLamina(caja, c);
  const d = (l: Traza['linea']) => 'M' + l.map((c) => { const [x, y] = pc(c); return `${(x * 16).toFixed(1)} ${(y * 12).toFixed(1)}`; }).join('L');
  const otras = n ? trazas.filter((e) => Math.abs(e.n - n) === 1).map((e) => d(e.linea)).join('') : '';
  const marcas = puntos.filter((p) => verPunto(p, n)).map((p) => { const [x, y] = pc(p.coords), pos = `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`;
    return p.url ? `<a class="marca m-${p.clase}" style="${pos}" href="${p.url}" data-punto="${p.id}" data-tipo="${p.tipo}" title="${esc(p.nombre)}">${interiorMarca(p)}</a>` : `<span class="marca m-${p.clase}" style="${pos}">${interiorMarca(p)}</span>`; }).join('');
  const img = `${base}/mapa/laminas/lamina-${n}`;
  return `<img src="${img}.webp" srcset="${img}-900.webp 900w, ${img}.webp 1600w" sizes="(max-width: 48rem) 150vw, 100vw" width="1600" height="1200" alt="" loading="lazy" decoding="async">
<svg viewBox="0 0 1600 1200" role="img" aria-label="${n ? `Traza de la etapa ${n} sobre el relieve de la costa` : 'Traza del Camiño entero sobre el relieve de la costa'}">${otras ? `<path class="t-otra" d="${otras}"/>` : ''}<path class="t-borde" d="${d(t.linea)}"/><path class="t-linea" d="${d(t.linea)}"/></svg>${marcas}<span class="caminante" hidden></span>`;
}

/** Coloca los nombres de faros e inicios sin que se pisen: cada uno prueba los cuatro lados de su marca y, si no cabe, espera a que haya más sitio. */
export function rotular(marcas: { el: HTMLElement; x: number; y: number }[], ancho: number) {
  const vivas = marcas.filter(({ el }) => /m-(faro|cabo)/.test(el.className)).map(({ el, x, y }) => {
    const n = el.querySelector<HTMLElement>('.nombre')!, cabo = el.classList.contains('m-cabo');
    return { n, x, y, cabo, w: n.offsetWidth, h: n.offsetHeight, r: cabo ? 11 : el.offsetWidth / 2 + 4 };
  });
  const cajas = vivas.map(({ x, y, r }) => [x - r, y - r, x + r, y + r]);
  // Carteles de servicios: van encima de su punto y, si dos se pisan, se queda el que tiene más. Al acercarse salen todos.
  const carteles = marcas.filter(({ el }) => el.classList.contains('m-pueblo') && !el.classList.contains('fuera')).sort((a, b) => +b.el.dataset.n! - +a.el.dataset.n!), puestos: number[][] = [];
  for (const { el, x, y } of carteles) { const w = el.querySelector<HTMLElement>('.cartel')!.offsetWidth / 2 + 1, b = [x - w, y - 46, x + w, y - 8], libre = !puestos.some((k) => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1]); el.classList.toggle('tapado', !libre); if (libre) puestos.push(b); }
  // Los demás puntos también se tocan: el rótulo los esquiva si puede
  cajas.push(...puestos);
  const puntos = marcas.filter(({ el }) => /m-(lugar|historia)/.test(el.className)).map(({ el, x, y }) => { const r = (el.querySelector<HTMLElement>('.disco')?.offsetWidth ?? 20) / 2; return [x - r, y - r, x + r, y + r]; });
  for (const { n, x, y, cabo, w, h, r } of vivas) {
    const g = r + 3;
    const c: Record<string, number[]> = { arriba: [x - w / 2, y - g - h, x + w / 2, y - g], abajo: [x - w / 2, y + g, x + w / 2, y + g + h], derecha: [x + g, y - h / 2, x + g + w, y + h / 2], izquierda: [x - g - w, y - h / 2, x - g, y + h / 2] };
    const lados = cabo ? ['abajo', 'derecha', 'izquierda', 'arriba'] : ['arriba', 'derecha', 'izquierda', 'abajo'];
    const cabe = (l: string, resto: number[][]) => { const b = c[l]; return b[0] > 4 && b[1] > 4 && b[2] < ancho - 4 && !resto.some((k) => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1]); };
    const lado = lados.find((l) => cabe(l, [...cajas, ...puntos])) ?? lados.find((l) => cabe(l, cajas));
    n.dataset.lado = lado ?? 'fuera';
    if (lado) cajas.push(c[lado]);
  }
}
