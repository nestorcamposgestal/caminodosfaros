const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Fichero servido tal cual, con el prefijo del despliegue. Las páginas se enlazan con ruta(), de src/i18n. */
export const fichero = (r: string) => `${base}/${r.replace(/^\//, '')}`;
/** Los ocho faros en orden de marcha, de Malpica a Fisterra. */
export const ORDEN_FAROS = ['faro-sisargas', 'faro-punta-nariga', 'faro-roncudo', 'faro-laxe', 'faro-vilan', 'faro-muxia', 'faro-tourinan', 'faro-fisterra'];
/** El mismo nombre en todos los idiomas, para rótulos donde «faro» sobra. */
export const NOMBRE_FARO: Record<string, string> = { 'faro-sisargas': 'Illas Sisargas', 'faro-punta-nariga': 'Punta Nariga' };
