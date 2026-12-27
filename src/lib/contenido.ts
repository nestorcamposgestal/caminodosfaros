// Las fichas en el idioma de la página: los datos de la española y los textos de su traducción. Si no la hay, salen en español.
import { getCollection, render, type CollectionEntry } from 'astro:content';
import type { Idioma } from '../i18n/idiomas';

type Datos<C extends keyof Une> = CollectionEntry<C>['data'];
export interface Ficha<C extends keyof Une = keyof Une> { id: string; data: Datos<C>; /** la ficha española */ original: CollectionEntry<C>; /** cuerpo, ya como componente */ cuerpo(): Promise<Awaited<ReturnType<typeof render>>['Content']> }

/** El Libro de Faros español abrevia a su manera; las cartas de los demás, con las siglas internacionales: GpD(2) B 15s es Fl(2) W 15s. */
const senal = (c: string | undefined, l: Idioma) => (l === 'gl' ? c : c?.replace(/^GpD/, 'Fl').replace(/^D /, 'Fl ').replace(/ B /, ' W '));
const par = <T, U>(a: T[], b: U[], que: string): [T, U][] => { if (a.length !== b.length) throw new Error(`${que}: hay ${b.length} en la traducción y ${a.length} en el original`); return a.map((x, i) => [x, b[i]]); };

const une = {
  etapas: (d: CollectionEntry<'etapas'>['data'], t: CollectionEntry<'etapasT'>['data'], f: string) => ({
    ...d, lema: t.lema, resumen: t.resumen, division: d.division && (t.division ?? d.division),
    avisos: par(d.avisos, t.avisos, `${f}, avisos`).map(([a, texto]) => ({ ...a, texto })),
    tramos: par(d.tramos, t.tramos, `${f}, tramos`).map(([a, b]) => ({ ...a, ...b })),
    puntos: par(d.puntos, t.puntos, `${f}, puntos`).map(([a, nombre]) => ({ ...a, nombre })),
  }),
  lugares: (d: CollectionEntry<'lugares'>['data'], t: CollectionEntry<'lugaresT'>['data'], _: string, l: Idioma) => ({ ...d, nombre: t.nombre, resumen: t.resumen, faro: d.faro && { ...d.faro, autor: t.autor ?? d.faro.autor, caracteristica: senal(d.faro.caracteristica, l) } }),
  historias: (d: CollectionEntry<'historias'>['data'], t: CollectionEntry<'historiasT'>['data']) => ({ ...d, titulo: t.titulo, entradilla: t.entradilla, epoca: t.epoca }),
  guia: (d: CollectionEntry<'guia'>['data'], t: CollectionEntry<'guiaT'>['data'], f: string) => ({ ...d, titulo: t.titulo, resumen: t.resumen, galeria: par(d.galeria, t.galeria, `${f}, galeria`).map(([g, nombre]) => ({ ...g, nombre })) }),
};
type Une = typeof une;

export async function fichas<C extends keyof Une>(tipo: C, l: Idioma): Promise<Ficha<C>[]> {
  const [originales, traducidas] = await Promise.all([getCollection(tipo), l === 'es' ? [] : getCollection(`${tipo}T`)]);
  const de = new Map(traducidas.map((t) => [t.id, t]));
  return originales.map((o) => {
    const id = `${l}/${tipo}/${o.id}`, t = de.get(id);
    return { id: o.id, original: o, data: t ? (une[tipo] as Function)(o.data, t.data, id, l) : o.data, cuerpo: async () => (await render(t ?? o)).Content } as Ficha<C>;
  });
}
