// Servicios y pueblos para el mapa, un fichero por idioma. El navegador lo pide solo cuando alguien enciende los servicios.
import { fotosDe } from '../../mapa/datos';
import { centro, pueblosEn, serviciosEn } from '../../lib/servicios';
import { IDIOMAS, ruta, textos, type Idioma } from '../../i18n';
export const getStaticPaths = () => IDIOMAS.map((idioma) => ({ params: { idioma } }));
export async function GET({ params }: { params: { idioma: Idioma } }) {
  const l = params.idioma, t = textos(l);
  return new Response(JSON.stringify({
    pueblos: await Promise.all(pueblosEn(t).map(async (p) => ({ id: `pueblo-${p.id}`, nombre: p.nombre, tipo: 'pueblo', clase: 'pueblo', etapa: p.etapas[0], etapas: p.etapas, coords: centro(p.id), texto: p.nota, url: ruta(l, `/servicios#${p.id}`), datos: [p.papel], fotos: await fotosDe(p.foto, p.foto.replace(/-\d$/, ''), l) }))),
    servicios: serviciosEn(t).map(({ f, clase, ...s }) => s),
  }), { headers: { 'content-type': 'application/json' } });
}
