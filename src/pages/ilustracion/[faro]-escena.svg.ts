import type { APIRoute } from 'astro';
import { FAROS, escena } from '../../ilustracion/faros.mjs';
/** Escena de cada faro como fichero propio: Foto.astro la usa cuando no hay fotografía libre. */
export const getStaticPaths = () => Object.keys(FAROS).map((faro) => ({ params: { faro } }));
export const GET: APIRoute = ({ params }) => new Response(escena(params.faro!), { headers: { 'Content-Type': 'image/svg+xml' } });
