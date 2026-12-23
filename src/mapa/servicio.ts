// Servicios del camino: lo que comparten la página, el mapa del servidor y el del navegador. Sin datos, para que pese poco.
export interface Servicio {
  id: string; /** nombre */ n: string; /** tipo */ t: string; /** clase, tal como se lee */ c: string;
  /** posición */ x: [number, number]; /** etapa */ e: number; km: number; /** metros hasta la traza */ d: number; /** pueblo */ p: string;
  tel?: string[]; web?: string; /** ficha en la web oficial, con fotos */ of?: string; dir?: string; /** fuente */ f: string;
}
export const CLASES: Record<string, { nombre: string; /** para los botones */ corto: string; nada: string }> = {
  dormir: { nombre: 'Dormir', corto: 'Dormir', nada: 'ningún sitio para dormir' },
  comer: { nombre: 'Comer', corto: 'Comer', nada: 'ningún restaurante' },
  bar: { nombre: 'Bares y cafés', corto: 'Bares', nada: 'ningún bar' },
  pan: { nombre: 'Pan y compra', corto: 'Compra', nada: 'ninguna tienda' },
  agua: { nombre: 'Fuentes', corto: 'Fuentes', nada: 'ninguna fuente' },
  salud: { nombre: 'Farmacia y salud', corto: 'Salud', nada: 'ninguna farmacia ni centro de salud' },
  taxi: { nombre: 'Taxi y bus', corto: 'Taxi y bus', nada: 'ninguna parada' },
  dinero: { nombre: 'Cajeros', corto: 'Cajeros', nada: 'ningún cajero' },
};
export const telefono = (t: string) => t.replace(/^(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');
export const lejania = (d: number) => (d < 40 ? 'En el propio camino' : d < 1000 ? `A ${Math.round(d / 10) * 10} m del camino` : `A ${(d / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 })} km del camino`);
export const AVISO_AGUA = 'Dato de OpenStreetMap. Si en la fuente no pone que es potable, no te fíes.';
