// Lo que el mapa necesita en tiempo de compilación.
import fs from 'node:fs';
import { getCollection } from 'astro:content';
import { ruta } from '../lib/web';
import luces from '../data/luces.json';
import type { Lamina, Punto, Traza } from './geo';

export const trazas = JSON.parse(fs.readFileSync('public/mapa/trazas.json', 'utf8')) as Traza[];
export const laminas = JSON.parse(fs.readFileSync('public/mapa/laminas/laminas.json', 'utf8')) as Record<string, Lamina>;

/** Posiciones del Instituto Hidrográfico de la Marina (docs/investigacion/02-camino-dos-faros.md, 4.2). */
const FAROS: Record<string, [string, number, [number, number]]> = {
  'faro-sisargas': ['Illas Sisargas', 1, [-8.84456, 43.3599]],
  'faro-punta-nariga': ['Punta Nariga', 1, [-8.91006, 43.32068]],
  'faro-roncudo': ['O Roncudo', 2, [-8.99051, 43.27493]],
  'faro-laxe': ['Laxe', 4, [-9.01123, 43.23215]],
  'faro-vilan': ['Cabo Vilán', 5, [-9.21138, 43.16035]],
  'faro-muxia': ['Muxía', 6, [-9.21973, 43.11306]],
  'faro-tourinan': ['Cabo Touriñán', 7, [-9.29815, 43.05338]],
  'faro-fisterra': ['Cabo Fisterra', 8, [-9.272, 42.88234]],
};

export async function puntosDelMapa(): Promise<Punto[]> {
  const [lugares, historias, etapas] = await Promise.all([getCollection('lugares'), getCollection('historias'), getCollection('etapas')]);
  const cadencia = luces as unknown as Record<string, { ms: number[] }>;
  const r: Punto[] = [];
  for (const [id, [nombre, etapa, coords]] of Object.entries(FAROS)) {
    const l = lugares.find((x) => x.id === id);
    r.push({ id, nombre, tipo: 'faro', clase: 'faro', etapa: l?.data.etapa ?? etapa, coords, texto: l?.data.resumen, url: l && ruta(`/lugares/${id}`), ms: cadencia[id]?.ms });
  }
  for (const { id, data: d } of lugares) if (d.coords && !(id in FAROS)) r.push({ id, nombre: d.nombre, tipo: d.tipo, clase: d.tipo === 'faro' ? 'faro' : 'lugar', etapa: d.etapa, coords: d.coords, texto: d.resumen, url: ruta(`/lugares/${id}`) });
  for (const { id, data: d } of historias) if (d.coords) r.push({ id: `h-${id}`, nombre: d.titulo, tipo: 'historia', clase: 'historia', etapa: d.etapa, coords: d.coords, texto: d.entradilla, url: ruta(`/historias/${id}`) });
  // Principio y fin de cada etapa. El 9 es el final del Camiño.
  for (const t of trazas) { const e = etapas.find((x) => x.data.num === t.n); r.push({ id: `inicio-${t.n}`, nombre: e?.data.inicio ?? `Etapa ${t.n}`, tipo: 'inicio', clase: 'cabo', etapa: t.n, coords: t.linea[0].slice(0, 2) as [number, number] }); }
  return r;
}
