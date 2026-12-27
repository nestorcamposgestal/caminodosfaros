// Lo que el mapa necesita en tiempo de compilación.
import fs from 'node:fs';
import { getImage } from 'astro:assets';
import { foto, otrasFotos } from '../lib/fotos';
import { fichas } from '../lib/contenido';
import { cifras, pon, ruta, textos, type Idioma } from '../i18n';
import luces from '../data/luces.json';
import { type FotoMapa, type Lamina, type Punto, type Traza } from './geo';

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

/** Foto de cada principio de etapa: la del pueblo o la playa donde se sale. */
const SALIDA = ['malpica', 'praia-de-ninons', 'etapa-3', 'laxe', 'arou', 'camarinas', 'muxia', 'praia-de-nemina'];

/** La foto pedida y sus hermanas (`id-2`, `id-3`…), en el tamaño justo para la ficha. */
export async function fotosDe(principal: string | undefined, id: string, l: Idioma): Promise<FotoMapa[] | undefined> {
  const f = [...new Set([principal, id, ...otrasFotos(id)])].map((x) => foto(x, l)).filter((x) => !!x);
  const r = await Promise.all(f.map(async ({ src, alt, autor, licencia, licenciaUrl, origen, nota }) => ({ src: (await getImage({ src, width: Math.min(760, src.width), format: 'webp', quality: 68 })).src, alt, autor, licencia, licenciaUrl, origen, nota })));
  return r.length ? r : undefined;
}

const hechos = new Map<Idioma, Promise<Punto[]>>();
/** Se calcula una vez por idioma y lo comparten las nueve páginas con mapa. */
export function puntosDelMapa(l: Idioma) {
  if (!hechos.has(l)) hechos.set(l, calcular(l));
  return hechos.get(l)!;
}

async function calcular(l: Idioma): Promise<Punto[]> {
  const [lugares, historias, etapas] = await Promise.all([fichas('lugares', l), fichas('historias', l), fichas('etapas', l)]);
  const { mapa: t, visor, comun, lucesAviso } = textos(l), { num, horas } = cifras(l);
  const enRuta = new Map<string, string>();
  for (const { data: e } of etapas) for (const p of e.puntos) if (p.lugar && !enRuta.has(p.lugar.id)) enRuta.set(p.lugar.id, pon(visor.kmEtapa, { km: num(p.km), n: e.num }));
  const situa = (id: string, etapa: number) => enRuta.get(id) ?? pon(comun.etapa, { n: etapa });
  const r: Punto[] = [];
  for (const [id, [nombre, etapa, coords]] of Object.entries(FAROS)) {
    const x = lugares.find((y) => y.id === id), f = x?.data.faro, e = x?.data.etapa ?? etapa;
    const datos = [situa(id, e), ...(f ? [pon(t.encendido, { anio: f.anio })] : []), ...(f?.alcanceMillas ? [pon(t.alcanza, { n: num(f.alcanceMillas, 0) })] : [])];
    r.push({ id, nombre, tipo: 'faro', clase: 'faro', etapa: e, coords, texto: x?.data.resumen, url: x && ruta(l, `/lugares/${id}`), ms: (luces as Record<string, number[]>)[id], datos, aviso: (lucesAviso as Record<string, string>)[id], fotos: await fotosDe(x?.data.foto, id, l) });
  }
  for (const { id, data: d } of lugares) if (d.coords && !(id in FAROS)) r.push({ id, nombre: d.nombre, tipo: d.tipo, clase: d.tipo === 'faro' ? 'faro' : 'lugar', etapa: d.etapa, coords: d.coords, texto: d.resumen, url: ruta(l, `/lugares/${id}`), datos: [situa(id, d.etapa), d.concello], fotos: await fotosDe(d.foto, id, l) });
  for (const { id, data: d } of historias) if (d.coords) r.push({ id: `h-${id}`, nombre: d.titulo, tipo: 'historia', clase: 'historia', etapa: d.etapa, coords: d.coords, texto: d.entradilla, url: ruta(l, `/historias/${id}`), datos: [pon(comun.etapa, { n: d.etapa }), d.epoca], fotos: await fotosDe(d.foto, id, l) });
  // Principio de cada etapa, que es también el final de la anterior.
  for (const { n, sube, linea } of trazas) {
    const e = etapas.find((x) => x.data.num === n)!.data, id = SALIDA[n - 1];
    r.push({
      id: `inicio-${n}`, nombre: e.inicio, tipo: 'inicio', clase: 'cabo', etapa: n, coords: linea[0].slice(0, 2) as [number, number],
      texto: pon(n === 1 ? t.inicio : t.enlace, { antes: n - 1, n, hasta: e.fin, lema: e.lema }),
      datos: [`${num(e.km)} km`, pon(t.ritmo, { h: horas(e.horasTotal) }), pon(t.subida, { m: num(sube, 0) })], url: ruta(l, `/etapas/${n}`), fotos: await fotosDe(id, id, l),
    });
  }
  return r;
}
