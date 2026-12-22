const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Ruta interna con el prefijo del despliegue (GitHub Pages) y barra final. */
export const ruta = (r = '/') => {
  const [camino, ancla] = r.split('#');
  const limpio = `/${camino.replace(/^\/|\/$/g, '')}/`.replace('//', '/');
  return `${base}${limpio}${ancla ? `#${ancla}` : ''}`;
};
/** Fichero servido tal cual, con el prefijo del despliegue. */
export const fichero = (r: string) => `${base}/${r.replace(/^\//, '')}`;
export const num = (n: number, dec = 1) => n.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec });
export const horas = (h: number) => {
  const m = Math.round((h % 1) * 60);
  return m ? `${Math.floor(h)} h ${m} min` : `${h} h`;
};
export const DIFICULTAD = ['Cómoda', 'Moderada', 'Exigente', 'Dura'];
export const PELIGRO = ['Sin peligro especial', 'Atención', 'Cuidado', 'Mucho cuidado'];
export const TIPOS: Record<string, { uno: string; varios: string; lema: string }> = {
  faro: { uno: 'Faro', varios: 'Faros', lema: 'Ocho luces y un nombre para todo esto' },
  playa: { uno: 'Playa', varios: 'Playas', lema: 'De la que tiene paseo a la que no tiene ni carretera' },
  acantilado: { uno: 'Acantilado', varios: 'Acantilados', lema: 'Donde se camina despacio y se mira dos veces' },
  mirador: { uno: 'Mirador', varios: 'Miradores', lema: 'Se suben sudando y se recuerdan mucho' },
  roca: { uno: 'Rocas', varios: 'Mares de granito', lema: 'El viento lleva siglos esculpiendo sin cobrar' },
  rio: { uno: 'Río', varios: 'Ríos y estuarios', lema: 'Cuando el camino se mete tierra adentro' },
  ave: { uno: 'Aves', varios: 'Aves', lema: 'Trae prismáticos y habla bajo' },
  puerto: { uno: 'Puerto', varios: 'Puertos', lema: 'Aquí se vive del mar, no de las vistas' },
  aldea: { uno: 'Aldea', varios: 'Aldeas', lema: 'Hórreos, huertas y algún perro que avisa' },
  arqueologia: { uno: 'Arqueología', varios: 'Arqueología', lema: 'Otros pasaron antes, hace cinco mil años' },
};
/** Los ocho faros en orden de marcha, de Malpica a Fisterra. */
export const ORDEN_FAROS = ['faro-sisargas', 'faro-punta-nariga', 'faro-roncudo', 'faro-laxe', 'faro-vilan', 'faro-muxia', 'faro-tourinan', 'faro-fisterra'];
