import type { APIRoute } from 'astro';
import fs from 'node:fs';
interface Traza { properties: { etapa: number; desde: string; hasta: string; osm_relation: number }; geometry: { coordinates: [number, number, number][] } }
const g = JSON.parse(fs.readFileSync('datos/etapas-osm.geojson', 'utf8')) as { features: Traza[] };
export const getStaticPaths = () => g.features.map((f) => ({ params: { fichero: `etapa-${f.properties.etapa}` }, props: { f } }));
export const GET: APIRoute = ({ props }) => {
  const { properties: p, geometry } = props.f as Traza;
  const pts = geometry.coordinates.map(([x, y, z]) => `<trkpt lat="${y}" lon="${x}"><ele>${z}</ele></trkpt>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="O Camiño dos Faros" xmlns="http://www.topografix.com/GPX/1/1">
<metadata><name>O Camiño dos Faros, etapa ${p.etapa}: ${p.desde}–${p.hasta}</name><copyright author="Colaboradores de OpenStreetMap"><license>https://www.openstreetmap.org/copyright</license></copyright><link href="https://www.openstreetmap.org/relation/${p.osm_relation}"/></metadata>
<trk><name>Etapa ${p.etapa}: ${p.desde}–${p.hasta}</name><trkseg>
${pts}
</trkseg></trk></gpx>`, { headers: { 'Content-Type': 'application/gpx+xml' } });
};
