import { cifras, pon, type Idioma } from '../i18n/idiomas';
// Servicios del camino: lo que comparten la página, el mapa del servidor y el del navegador. Sin datos, para que pese poco.
export interface Servicio {
  id: string; /** nombre */ n: string; /** tipo */ t: string; /** clase, tal como se lee */ c: string;
  /** posición */ x: [number, number]; /** etapa */ e: number; km: number; /** metros hasta la traza */ d: number; /** pueblo */ p: string;
  tel?: string[]; web?: string; /** ficha en la web oficial, con fotos */ of?: string; dir?: string; /** fuente */ f: string;
}
/** Tipos de servicio, en el orden en que salen. */
export const CLASES = ['dormir', 'comer', 'bar', 'pan', 'agua', 'salud', 'taxi', 'dinero'] as const;
export type Clase = (typeof CLASES)[number];
/** Quien no lee en español ni en gallego probablemente llama desde fuera: con el prefijo a la vista. */
export const telefono = (t: string, l: Idioma) => (l === 'es' || l === 'gl' ? '' : '+34 ') + t.replace(/^(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');
export const lejania = (d: number, t: { aqui: string; m: string; km: string }, l: Idioma) => (d < 40 ? t.aqui : d < 1000 ? pon(t.m, { n: Math.round(d / 10) * 10 }) : pon(t.km, { n: cifras(l).corto(d / 1000) }));
