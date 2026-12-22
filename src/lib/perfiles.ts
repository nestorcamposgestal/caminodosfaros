import datos from '../data/perfiles.json';
export interface Perfil { km: number; sube: number; baja: number; max: number; osm: number; puntos: [number, number][] }
export const perfiles = datos as unknown as Record<string, Perfil>;
const f = (n: number) => +n.toFixed(1);
/** Área del perfil en un viewBox de ancho x alto; `techo` fija la escala común entre etapas. */
export function area(p: Perfil, ancho: number, alto: number, techo = 320, suelo = 0) {
  const km = p.puntos.at(-1)![0];
  const l = p.puntos.map(([k, m]) => `${f((k / km) * ancho)} ${f(alto - suelo - (m / techo) * (alto - suelo))}`);
  return `M0 ${alto}L${l.join('L')}L${ancho} ${alto}Z`;
}
export const linea = (p: Perfil, ancho: number, alto: number, techo = 320, suelo = 0) => area(p, ancho, alto, techo, suelo).replace(/^M0 [\d.]+L/, 'M').replace(/L[\d.]+ [\d.]+Z$/, '');
export function altitudEn(p: Perfil, km: number) {
  const fin = p.puntos.at(-1)![0], k = Math.min(km, fin);
  return p.puntos.reduce((a, b) => (Math.abs(b[0] - k) < Math.abs(a[0] - k) ? b : a))[1];
}
