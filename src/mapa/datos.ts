// Lo que el mapa necesita en tiempo de compilación.
import fs from 'node:fs';
import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';
import { foto, otrasFotos } from '../lib/fotos';
import { horas, num, ruta } from '../lib/web';
import luces from '../data/luces.json';
import { n0, type FotoMapa, type Lamina, type Punto, type Traza } from './geo';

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
export async function fotosDe(principal: string | undefined, id: string): Promise<FotoMapa[] | undefined> {
  const f = [...new Set([principal, id, ...otrasFotos(id)])].map((x) => foto(x)).filter((x) => !!x);
  const r = await Promise.all(f.map(async ({ src, alt, autor, licencia, licenciaUrl, origen, nota }) => ({ src: (await getImage({ src, width: Math.min(760, src.width), format: 'webp', quality: 68 })).src, alt, autor, licencia, licenciaUrl, origen, nota })));
  return r.length ? r : undefined;
}

let hechos: Promise<Punto[]> | undefined;
/** Se calcula una vez y lo comparten las nueve páginas con mapa. */
export const puntosDelMapa = () => (hechos ??= calcular());

async function calcular(): Promise<Punto[]> {
  const [lugares, historias, etapas] = await Promise.all([getCollection('lugares'), getCollection('historias'), getCollection('etapas')]);
  const cadencia = luces as unknown as Record<string, { ms: number[]; frase: string; aviso?: string }>;
  const enRuta = new Map<string, string>();
  for (const { data: e } of etapas) for (const p of e.puntos) if (p.lugar && !enRuta.has(p.lugar.id)) enRuta.set(p.lugar.id, `Km ${num(p.km)} de la etapa ${e.num}`);
  const situa = (id: string, etapa: number) => enRuta.get(id) ?? `Etapa ${etapa}`;
  const r: Punto[] = [];
  for (const [id, [nombre, etapa, coords]] of Object.entries(FAROS)) {
    const l = lugares.find((x) => x.id === id), f = l?.data.faro, luz = cadencia[id], e = l?.data.etapa ?? etapa;
    const datos = [situa(id, e), ...(f ? [`Encendido en ${f.anio}`] : []), ...(f?.alcanceMillas ? [`Alcanza ${num(f.alcanceMillas, 0)} millas`] : [])];
    r.push({ id, nombre, tipo: 'faro', clase: 'faro', etapa: e, coords, texto: l?.data.resumen, url: l && ruta(`/lugares/${id}`), ms: luz?.ms, datos, aviso: luz?.aviso, fotos: await fotosDe(l?.data.foto, id) });
  }
  for (const { id, data: d } of lugares) if (d.coords && !(id in FAROS)) r.push({ id, nombre: d.nombre, tipo: d.tipo, clase: d.tipo === 'faro' ? 'faro' : 'lugar', etapa: d.etapa, coords: d.coords, texto: d.resumen, url: ruta(`/lugares/${id}`), datos: [situa(id, d.etapa), d.concello], fotos: await fotosDe(d.foto, id) });
  for (const { id, data: d } of historias) if (d.coords) r.push({ id: `h-${id}`, nombre: d.titulo, tipo: 'historia', clase: 'historia', etapa: d.etapa, coords: d.coords, texto: d.entradilla, url: ruta(`/historias/${id}`), datos: [`Etapa ${d.etapa}`, d.epoca], fotos: await fotosDe(d.foto, id) });
  // Principio de cada etapa, que es también el final de la anterior.
  for (const t of trazas) {
    const e = etapas.find((x) => x.data.num === t.n)?.data, id = SALIDA[t.n - 1];
    r.push({
      id: `inicio-${t.n}`, nombre: e?.inicio ?? `Etapa ${t.n}`, tipo: 'inicio', clase: 'cabo', etapa: t.n, coords: t.linea[0].slice(0, 2) as [number, number],
      ...(e && {
        texto: `${t.n === 1 ? 'Aquí empieza el Camiño. La primera etapa va' : `Aquí acaba la etapa ${t.n - 1} y empieza la ${t.n}, que va`} hasta ${e.fin}. ${e.lema}`,
        datos: [`${num(e.km)} km`, `${horas(e.horasTotal)} a ritmo trasno`, `+${n0(t.sube)} m de subida`], url: ruta(`/etapas/${t.n}`), fotos: await fotosDe(id, id),
      }),
    });
  }
  return r;
}
