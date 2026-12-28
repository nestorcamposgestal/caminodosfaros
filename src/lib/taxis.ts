// Taxis: a quién llamar y cuánto cuesta. Los teléfonos y los precios son los de la lista oficial; aquí se ordenan por etapas.
import datos from '../data/taxis.json';
import { LOCALE, type Idioma } from '../i18n/idiomas';
export interface Zona { /** villas donde tienen parada */ de: string[]; /** pueblos de la web que atienden */ pueblos: string[]; taxis: [nombre: string | null, tel: string, plazas?: number][] }
/** De dónde a dónde y por cuánto. «@id» es un lugar de la web y «#n», un aeropuerto de los textos. */
export type Trayecto = [string, string, number, string?];
const zonas = datos.zonas as unknown as Record<string, Zona>;
/** Los de una etapa. El primer trayecto es siempre la vuelta al inicio. */
export const taxisEn = (etapa: number) => { const e = datos.etapas[etapa - 1]; return { zonas: e.zonas.map((z) => zonas[z]), trayectos: e.trayectos as Trayecto[] }; };
/** Al acabar: de Fisterra a por el coche o al aeropuerto. */
export const vuelta = { zonas: [zonas.fisterra], trayectos: datos.vuelta.map(([a, p]) => ['Fisterra', a, p] as Trayecto) };
/** Los que van a un pueblo, sean de allí o del de al lado. */
export const taxisDe = (pueblo: string) => Object.values(zonas).filter((z) => z.pueblos.includes(pueblo));
export const cuantosTaxis = (l: Zona[] = Object.values(zonas)) => l.reduce((n, z) => n + z.taxis.length, 0);
/** Teléfono de la parada de una villa, si tiene. */
export const parada = (pueblo: string) => zonas[pueblo]?.taxis.find(([n]) => !n)?.[1];
export const fuente = datos.fuente;
export const visto = (l: Idioma) => new Date(datos.fecha).toLocaleDateString(LOCALE[l], { month: 'long', year: 'numeric' });
