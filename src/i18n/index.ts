// Textos de la interfaz. El original está en es/textos.json; docs/TRADUCIR.md explica cómo se traduce.
import es from './es/textos.json';
import { cifras, partes, ruta, type Idioma } from './idiomas';
export * from './idiomas';
export type Textos = typeof es;

const otros = import.meta.glob<{ default: object }>('./{gl,en,de,it}/textos.json', { eager: true });
/** Lo que le falte a una traducción sale en español. */
const completa = (o: any, t: any): any => (t === undefined ? o : typeof o !== 'object' ? t : Array.isArray(o) ? o.map((x, i) => completa(x, t[i])) : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, completa(v, t[k])])));
const hechos = new Map<Idioma, Textos>([['es', es]]);
export function textos(l: Idioma) {
  if (!hechos.has(l)) hechos.set(l, completa(es, otros[`./${l}/textos.json`]?.default));
  return hechos.get(l)!;
}

/** Convierte <1>…</1>, <2>…</2>… en enlaces. El resultado es HTML. */
export const enlaza = (t: string, ...adonde: string[]) => t.replace(/<(\d)>(.*?)<\/\1>/g, (_, n, s) => {
  const h = adonde[n - 1];
  return `<a href="${h}"${/^https?:/.test(h) ? ' rel="noopener"' : /\.gpx$/.test(h) ? ' download' : ''}>${s}</a>`;
});

/** Todo lo que una página o un componente necesita de su idioma: usar(Astro.url). */
export function usar(url: URL) {
  const { idioma } = partes(url.pathname);
  return { idioma, t: textos(idioma), ruta: (r?: string) => ruta(idioma, r), ...cifras(idioma) };
}
