import type { APIRoute } from 'astro';
import { panorama } from '../../ilustracion/panorama.mjs';
/** Lámina de portada como fichero propio: cada pantalla baja solo la que usa. */
export const getStaticPaths = () => [{ params: { modo: 'costa-ancha' }, props: { modo: 'ancho' } }, { params: { modo: 'costa-alta' }, props: { modo: 'alto' } }];
export const GET: APIRoute = ({ props }) => new Response(panorama(props.modo as 'ancho' | 'alto'), { headers: { 'Content-Type': 'image/svg+xml' } });
