// Idiomas y direcciones. Sin textos, para que también pueda usarlo el navegador.
export const IDIOMAS = ['es', 'gl', 'en', 'de', 'it'] as const;
export type Idioma = (typeof IDIOMAS)[number];
export const NOMBRES: Record<Idioma, string> = { es: 'Español', gl: 'Galego', en: 'English', de: 'Deutsch', it: 'Italiano' };
/** Para fechas y cifras. Si el navegador no sabe gallego, usa el formato español, que es el mismo. */
export const LOCALE: Record<Idioma, string[]> = { es: ['es-ES'], gl: ['gl-ES', 'es-ES'], en: ['en-GB'], de: ['de-DE'], it: ['it-IT'] };

/** Cómo se llama cada sección en la dirección, en el orden de IDIOMAS. El español vive en la raíz y los demás en /gl/, /en/… */
const SECCIONES = {
  etapas: ['etapas', 'etapas', 'stages', 'etappen', 'tappe'],
  mapa: ['mapa', 'mapa', 'map', 'karte', 'mappa'],
  faros: ['faros', 'faros', 'lighthouses', 'leuchttuerme', 'fari'],
  lugares: ['lugares', 'lugares', 'places', 'orte', 'luoghi'],
  historias: ['historias', 'historias', 'stories', 'geschichten', 'storie'],
  preparar: ['preparar', 'preparar', 'prepare', 'vorbereitung', 'preparare'],
  servicios: ['servicios', 'servizos', 'services', 'versorgung', 'servizi'],
  naturaleza: ['naturaleza', 'natureza', 'nature', 'natur', 'natura'],
  'os-trasnos': ['os-trasnos', 'os-trasnos', 'os-trasnos', 'os-trasnos', 'os-trasnos'],
  marca: ['marca', 'marca', 'brand', 'marke', 'marchio'],
  creditos: ['creditos', 'creditos', 'credits', 'nachweise', 'crediti'],
} as const;
export type Seccion = keyof typeof SECCIONES;

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const nombre = (s: string, l: Idioma) => SECCIONES[s as Seccion]?.[IDIOMAS.indexOf(l)] ?? s;

/** Dirección de una página en un idioma, a partir de la española: ruta('en', '/etapas/3#mapa') → /base/en/stages/3/#mapa */
export function ruta(l: Idioma, r = '/') {
  const [camino, ancla] = r.split('#'), [s, ...resto] = camino.split('/').filter(Boolean);
  const tramos = [...(l === 'es' ? [] : [l]), ...(s ? [nombre(s, l)] : []), ...resto];
  return `${base}/${tramos.map((t) => `${t}/`).join('')}${ancla ? `#${ancla}` : ''}`;
}
/** Idioma, sección (con su nombre español) y lo que viene detrás en una dirección de la web. */
export function partes(camino: string) {
  const t = camino.slice(base.length).split('/').filter(Boolean);
  const idioma = (IDIOMAS as readonly string[]).includes(t[0]) ? (t.shift() as Idioma) : 'es';
  const s = t.shift(), seccion = (Object.keys(SECCIONES) as Seccion[]).find((k) => nombre(k, idioma) === s);
  return { idioma, seccion, resto: t };
}
/** La misma página en los cinco idiomas. Si la dirección no es de ninguna sección, las cinco portadas. */
export function alternas(camino: string) {
  const { seccion, resto } = partes(camino), r = seccion ? `/${[seccion, ...resto].join('/')}` : '/';
  return IDIOMAS.map((l) => ({ l, url: ruta(l, r) }));
}
/** Lo que devuelve getStaticPaths: cada ficha de una sección en los cinco idiomas. */
export const enCadaIdioma = <P extends object>(seccion: Seccion | null, fichas: { params: Record<string, string>; props?: P }[] = [{ params: {} }]) =>
  IDIOMAS.flatMap((l) => fichas.map(({ params, props }) => ({ params: { idioma: l === 'es' ? undefined : l, ...(seccion && { [seccion]: nombre(seccion, l) }), ...params }, props: { ...props, idioma: l } as P & { idioma: Idioma } })));

/** Rellena los {huecos} de un texto. */
export const pon = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k]));
export const cifras = (l: Idioma) => ({
  num: (n: number, dec = 1) => n.toLocaleString(LOCALE[l], { minimumFractionDigits: dec, maximumFractionDigits: dec }),
  /** Un decimal como mucho. */
  corto: (n: number) => n.toLocaleString(LOCALE[l], { maximumFractionDigits: 1 }),
  /** Con espacios que no parten: «8 h 15 min» va siempre en una línea. */
  horas: (h: number) => { const m = Math.round((h % 1) * 60); return m ? `${Math.floor(h)}\u00a0h\u00a0${m}\u00a0min` : `${h}\u00a0h`; },
  /** Sin céntimos: «18 €», o «€18» en inglés. */
  euros: (n: number) => n.toLocaleString(LOCALE[l], { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }),
  /** «Arou, Camelle y Camariñas». */
  lista: (x: string[]) => new Intl.ListFormat(LOCALE[l]).format(x),
  /** En minúscula a mitad de frase, menos en alemán. */
  min: (s: string) => (l === 'de' ? s : s.toLowerCase()),
});
