import type { ImageMetadata } from 'astro';
import datos from '../data/fotos.json';
export interface FichaFoto { alt: string; autor: string; licencia: string; licenciaUrl?: string; origen: string; ancho: number; alto: number; foco?: string; modificada?: boolean; /** Dónde se hizo, si no es el sitio del que habla la página. */ nota?: string }
const ficheros = import.meta.glob<{ default: ImageMetadata }>('../assets/fotos/*.jpg', { eager: true });
const fichas = datos as Record<string, FichaFoto>;
export function foto(id?: string) {
  if (!id || !fichas[id]) return undefined;
  const f = ficheros[`../assets/fotos/${id}.jpg`];
  return f ? { id, src: f.default, ...fichas[id] } : undefined;
}
export const todasLasFotos = () => Object.keys(fichas).sort().map((id) => foto(id)!).filter(Boolean);
/** Las demás fotos de un lugar o una historia: `id-2`, `id-3`… hasta `id-6`. */
export const otrasFotos = (id: string) => [2, 3, 4, 5, 6].map((n) => `${id}-${n}`).filter((x) => foto(x));
