// Servicios y pueblos para el mapa. El navegador lo pide solo cuando alguien enciende los servicios.
import { fotosDe } from '../../mapa/datos';
import { centro, pueblos, servicios } from '../../lib/servicios';
import { ruta } from '../../lib/web';
export async function GET() {
  return new Response(JSON.stringify({
    pueblos: await Promise.all(pueblos.map(async (p) => ({ id: `pueblo-${p.id}`, nombre: p.nombre, tipo: 'pueblo', clase: 'pueblo', etapa: p.etapas[0], etapas: p.etapas, coords: centro(p.id), texto: p.nota, url: ruta(`/servicios#${p.id}`), datos: [p.papel], fotos: await fotosDe(p.foto, p.foto.replace(/-\d$/, '')) }))),
    servicios: servicios.map(({ f, ...s }) => s),
  }), { headers: { 'content-type': 'application/json' } });
}
