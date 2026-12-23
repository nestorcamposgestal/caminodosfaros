"""Descarga el relieve del IGN por WCS: MDT25 de contexto y MDT05 solo en las celdas a menos de unos 3 km de la traza.
   Uso: python 1-descargar.py CARPETA_DE_TRABAJO     (unos 200 MB, 43 peticiones; se puede repetir sin volver a bajar)"""
import json, math, os, sys, time, requests
from shapely.geometry import LineString, MultiLineString, box
os.makedirs(sys.argv[1], exist_ok=True); RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); os.chdir(sys.argv[1])
S = requests.Session(); S.headers['User-Agent'] = 'mapa-3d-caminodosfaros'
def baja(cobertura, b, fichero):
    if os.path.exists(fichero): return
    r = S.get(f"https://servicios.idee.es/wcs-inspire/mdt?service=WCS&version=2.0.1&request=GetCoverage&CoverageId={cobertura}&subset=lat({b[1]:.5f},{b[3]:.5f})&subset=long({b[0]:.5f},{b[2]:.5f})&format=image/tiff", timeout=180)
    if not r.ok or 'tiff' not in r.headers.get('content-type', ''): raise SystemExit(f'{fichero}: {r.status_code} {r.text[:400]}')
    open(fichero, 'wb').write(r.content); time.sleep(.3)
baja('Elevacion4258_25', (-9.60, 42.65, -8.90, 43.55), 'ctxA.tif'); baja('Elevacion4258_25', (-8.91, 42.65, -8.20, 43.55), 'ctxB.tif')  # el servicio limita a 4096 px por lado
g = json.load(open(f'{RAIZ}/datos/etapas-osm.geojson'))['features']
json.dump([dict(coords=[p[:2] for p in f['geometry']['coordinates']]) for f in g], open('trace_osm.json', 'w'))
cerca = MultiLineString([LineString([p[:2] for p in f['geometry']['coordinates']]) for f in g]).buffer(.032); L = .06; e = .0003
for i in range(math.floor(-9.42 / L), math.ceil(-8.6 / L) + 1):
    for j in range(math.floor(42.80 / L), math.ceil(43.44 / L) + 1):
        b = (i * L, j * L, (i + 1) * L, (j + 1) * L)
        if box(*b).intersects(cerca): baja('Elevacion4258_5', (b[0] - e, b[1] - e, b[2] + e, b[3] + e), f'c5_{i}_{j}.tif')
