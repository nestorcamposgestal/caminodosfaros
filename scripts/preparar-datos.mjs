// Resume la traza abierta (datos/etapas-osm.geojson) en perfiles ligeros para las páginas.
import fs from 'node:fs';
const g = JSON.parse(fs.readFileSync('datos/etapas-osm.geojson', 'utf8'));
const sal = {};
for (const f of g.features) {
  const p = f.properties, c = p.perfil_km_m, n = 180, puntos = [];
  const total = c.at(-1)[0];
  for (let i = 0; i <= n; i++) {
    const a = (total * i) / n, b = (total * (i + 1)) / n;
    // máximo de cada tramo: que ninguna cumbre desaparezca al resumir
    const v = c.filter(([k]) => k >= a && k < b).map(([, m]) => m);
    puntos.push([+a.toFixed(2), Math.round(v.length ? (i % 2 ? Math.max(...v) : Math.min(...v)) : c.at(-1)[1])]);
  }
  sal[p.etapa] = { km: p.distancia_km, sube: p.desnivel_subida_m, baja: p.desnivel_bajada_m, max: Math.round(p.altitud_max_m), osm: p.osm_relation, puntos };
}
fs.writeFileSync('src/data/perfiles.json', JSON.stringify(sal));
console.log(Object.entries(sal).map(([k, v]) => `${k}: ${v.km} km +${v.sube} -${v.baja} máx ${v.max}`).join('\n'));
