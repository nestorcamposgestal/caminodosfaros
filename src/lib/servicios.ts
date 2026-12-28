import datos from '../data/servicios.json';
import type { Servicio } from '../mapa/servicio';
import { LOCALE, type Idioma } from '../i18n/idiomas';
import type { Textos } from '../i18n';
import { parada } from './taxis';
export * from '../mapa/servicio';
/** Lo que genera scripts/servicios.py. OpenStreetMap sabe dónde paran los taxis; el teléfono de la parada lo pone la lista oficial. */
export const servicios = (datos.servicios as unknown as Servicio[]).map((s) => { const tel = s.c === 'Parada de taxis' && parada(s.p); return tel ? { ...s, tel: [tel] } : s; });
/** Con la clase traducida. Los que se llaman como su clase («Fuente», «Farmacia») se traducen también. */
export const serviciosEn = (t: Textos) => servicios.map((s) => { const c = (t.oficios as Record<string, string>)[s.c] ?? s.c; return { ...s, c, n: s.n === s.c ? c : s.n, clase: s.c }; });
export const fecha = (l: Idioma) => new Date(datos.fecha).toLocaleDateString(LOCALE[l], { month: 'long', year: 'numeric' });
/** Sitios que la web oficial recoge y las bases abiertas no: solo nombre y enlace. */
export const soloOficial = datos.solo as { n: string; t: string; p: string; of: string }[];
export const OFICIAL = 'https://www.caminodosfaros.com';
export interface Pueblo { id: string; foto: string; etapas: number[] }
/** En el orden en que se pasa por ellos. Sus textos están en «pueblos», en src/i18n/es/textos.json. */
export const pueblos: Pueblo[] = [
  { id: 'malpica', foto: 'malpica-3', etapas: [1] },
  { id: 'barizo', foto: 'praia-de-barizo', etapas: [1] },
  { id: 'ninons', foto: 'praia-de-ninons', etapas: [1, 2] },
  { id: 'corme', foto: 'corme', etapas: [2] },
  { id: 'balares', foto: 'praia-de-balares', etapas: [2] },
  { id: 'ponteceso', foto: 'senda-do-anllons-4', etapas: [2, 3] },
  { id: 'neano', foto: 'senda-do-anllons', etapas: [3] },
  { id: 'canduas', foto: 'canduas-2', etapas: [3] },
  { id: 'laxe', foto: 'laxe', etapas: [3, 4] },
  { id: 'traba', foto: 'praia-de-traba', etapas: [4] },
  { id: 'camelle', foto: 'camelle', etapas: [4] },
  { id: 'arou', foto: 'arou', etapas: [4, 5] },
  { id: 'vilan', foto: 'faro-vilan', etapas: [5] },
  { id: 'camarinas', foto: 'camarinas', etapas: [5, 6] },
  { id: 'ponte-do-porto', foto: 'ponte-do-porto', etapas: [6] },
  { id: 'lago', foto: 'praia-do-lago', etapas: [6] },
  { id: 'os-muinos', foto: 'os-muinos', etapas: [6] },
  { id: 'muxia', foto: 'muxia', etapas: [6, 7] },
  { id: 'tourinan', foto: 'faro-tourinan', etapas: [7] },
  { id: 'nemina', foto: 'praia-de-nemina', etapas: [7, 8] },
  { id: 'lires', foto: 'lires', etapas: [8] },
  { id: 'fisterra', foto: 'fisterra', etapas: [8] },
];
/** Los pueblos con su nombre, su sitio en la ruta y su nota. */
export const pueblosEn = (t: Textos) => pueblos.map((p) => { const [nombre, papel, nota] = t.pueblos[p.id as keyof Textos['pueblos']]; return { ...p, nombre, papel, nota }; });
export const cuantos = (p: string, t: string) => [...servicios, ...soloOficial].filter((s) => s.p === p && s.t === t).length;
/** Centro de un pueblo: la mediana de los servicios que tiene junto al camino, para que uno apartado no lo arrastre. */
export function centro(p: string): [number, number] {
  const todos = servicios.filter((s) => s.p === p), junto = todos.filter((s) => s.d < 700), de = junto.length ? junto : todos, m = (i: 0 | 1) => de.map((s) => s.x[i]).sort((a, b) => a - b)[de.length >> 1];
  return [m(0), m(1)];
}
