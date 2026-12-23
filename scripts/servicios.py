#!/usr/bin/env python3
"""Servicios junto al Camiño (dormir, comer, pan, agua, farmacias…) a partir de datos abiertos.

  python3 scripts/servicios.py CARPETA        descarga lo que falte en CARPETA y escribe src/data/servicios.json

Fuentes: OpenStreetMap (ODbL) y los conjuntos «Aloxamentos turísticos» y «Restaurantes» de Turismo de Galicia
(CC BY-SA 4.0, abertos.xunta.gal 0021 y 0169). El robots.txt de turismo.gal pide no recorrer su buscador
paginado: aquí solo se leen las páginas por concello y categoría y la ficha de cada establecimiento.
Para refrescar los datos, usa una carpeta vacía. Los enlaces a las fichas de la web oficial se conservan.
"""
import difflib, gzip, html, json, math, os, re, sys, time, unicodedata, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, 'src/data/servicios.json')
LEJOS = 2500  # metros a la traza
CAJA = '42.86,-9.32,43.36,-8.72'
OVERPASS = 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
SIT = 'https://www.turismo.gal/localizador-de-recursos/-/sit/'
CONCELLOS = ['malpica-de-bergantinos', 'ponteceso', 'cabana-de-bergantinos', 'laxe', 'camarinas', 'vimianzo', 'muxia', 'cee', 'fisterra']
CATEGORIAS = {
    'donde-alojarse': {
        'hoteles': ['1-estrella', '1-estrella-superior', '2-estrellas', '2-estrellas-superior', '3-estrellas', '3-estrellas-superior', '4-estrellas'],
        'pensiones': ['1-estrella', '2-estrellas', '3-estrellas'], 'turismo-rural': ['grupo-b-casa-de-aldea-', 'grupo-c-casa-de-labranza-'],
        'albergues': [], 'campings': [], 'apartamentos': []},
    'donde-comer': {'restaurantes': ['4-categoria-1-tenedor', '3-categoria-2-tenedores', '2-categoria-3-tenedores']},
}
# Pueblos en el orden en que se pasa por ellos.
PUEBLOS = {
    'malpica': (-8.8090, 43.3223), 'barizo': (-8.8736, 43.3128), 'ninons': (-8.9046, 43.2945), 'corme': (-8.9630, 43.2615), 'balares': (-8.9422, 43.2418),
    'ponteceso': (-8.9012, 43.2423), 'neano': (-8.9150, 43.2270), 'canduas': (-8.9576, 43.2157), 'laxe': (-9.0050, 43.2200), 'traba': (-9.0500, 43.1850),
    'camelle': (-9.0906, 43.1847), 'arou': (-9.1074, 43.1840), 'vilan': (-9.2050, 43.1590), 'camarinas': (-9.1840, 43.1290), 'ponte-do-porto': (-9.1152, 43.1379),
    'lago': (-9.1649, 43.1055), 'os-muinos': (-9.1890, 43.0835), 'muxia': (-9.2180, 43.1045), 'tourinan': (-9.2850, 43.0450), 'nemina': (-9.2560, 43.0110), 'lires': (-9.2420, 43.0010), 'fisterra': (-9.2640, 42.9060),
}

CONCELLO = {**dict.fromkeys(('malpica', 'barizo'), 'malpica-de-bergantinos'), **dict.fromkeys(('ninons', 'corme', 'balares', 'ponteceso'), 'ponteceso'), **dict.fromkeys(('neano', 'canduas'), 'cabana-de-bergantinos'),
            **dict.fromkeys(('laxe', 'traba'), 'laxe'), **dict.fromkeys(('camelle', 'arou', 'vilan', 'camarinas', 'ponte-do-porto'), 'camarinas'), **dict.fromkeys(('lago', 'os-muinos', 'muxia', 'tourinan', 'nemina'), 'muxia'), 'lires': 'cee', 'fisterra': 'fisterra'}
def pueblo(x): return min(PUEBLOS, key=lambda p: metros(x, PUEBLOS[p]))

# ---------- descarga ----------
def pide(url, datos=None):
    for i in range(3):
        try:
            r = urllib.request.Request(url, data=datos, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Encoding': 'gzip'})
            with urllib.request.urlopen(r, timeout=90) as x:
                b = x.read(); time.sleep(0.4)
                return (gzip.decompress(b) if x.headers.get('Content-Encoding') == 'gzip' else b).decode('utf-8', 'ignore')
        except Exception as e: error = e; time.sleep(3 * (i + 1))
    print('no se pudo leer', url, error); return ''

def osm():
    q = f'''[out:json][timeout:80];(nwr["tourism"~"^(hotel|hostel|guest_house|motel|apartment|camp_site)$"]({CAJA});
nwr["amenity"~"^(restaurant|bar|cafe|pub|fast_food|pharmacy|taxi|drinking_water|atm|bank|bus_station|clinic)$"]({CAJA});
nwr["shop"~"^(bakery|supermarket|convenience)$"]({CAJA}););out center tags;'''
    return json.loads(pide(OVERPASS, urllib.parse.urlencode({'data': q}).encode()))['elements']

def listado(a):
    m = re.search(r'total de\s*<strong>(\d+)', a); n = int(m[1]) if m else 0; d = {}
    for tr in a.split('list-item margin-bottom-s')[1:]:
        m = re.search(r'href="/recurso/-/detalle/(\d+)/([^?"]+)[^"]*"[^>]*class="title mod-href">([^<]+)', tr)
        s = re.search(r'<small class="show">(.*?)</small>', tr, re.S)
        if m: d[m[1]] = dict(id=m[1], slug=m[2], nombre=html.unescape(m[3]).strip(), tipo=re.sub(r'\s+', ' ', html.unescape(s[1])).strip() if s else '')
    return n, d

def ficha(x):
    a = pide(f"https://www.turismo.gal/recurso/-/detalle/{x['id']}/{x['slug']}?langId=es_ES")
    t = re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', re.sub(r'<(script|style).*?</\1>', '', a, flags=re.S))))
    i = t.find('Localización', t.find('Datos do recurso')); b = t[i:i + 900] if i > 0 else ''
    m = re.search(r"Coordenadas: (\d+)º (\d+)' ([\d.]+)\" N - (\d+)º (\d+)' ([\d.]+)\" W", t)
    if m: g = [float(v) for v in m.groups()]; x['lat'] = g[0] + g[1] / 60 + g[2] / 3600; x['lon'] = -(g[3] + g[4] / 60 + g[5] / 3600)
    c = b[b.find('Coordenadas'):] if 'Coordenadas' in b else b
    x['tel'] = list(dict.fromkeys(re.sub(r'\s', '', y) for y in re.findall(r'\+34(?: ?\d){9}', c)))[:3]
    w = re.findall(r'https?://[^\s<>"]+', c); x['web'] = w[0] if w else None
    return x

def turismo():
    def uno(z):
        sec, cat, subs, con = z
        n, d = listado(pide(f'{SIT}{sec}/{cat}/{con}?langId=es_ES'))
        for s in subs if n > len(d) else []: d.update(listado(pide(f'{SIT}{sec}/{cat}/{s}/{con}?langId=es_ES'))[1])
        if n > len(d): print(f'{cat} en {con}: {len(d)} de {n}; el resto, por OpenStreetMap')
        return [{**x, 'cat': cat, 'concello': con} for x in d.values()]
    with ThreadPoolExecutor(4) as p:
        L = {x['id']: x for l in p.map(uno, [(s, c, b, k) for s, v in CATEGORIAS.items() for c, b in v.items() for k in CONCELLOS]) for x in l}
        return list(p.map(ficha, L.values()))

def cache(carpeta, nombre, hacer):
    f = os.path.join(carpeta, nombre)
    if not os.path.exists(f):
        with open(f, 'w') as h: json.dump(hacer(), h, ensure_ascii=False)
    return json.load(open(f))

# ---------- cálculo ----------
TRAZAS = json.load(open(os.path.join(RAIZ, 'public/mapa/trazas.json')))
def metros(a, b): return math.hypot((a[0] - b[0]) * 111320 * math.cos(math.radians(a[1])), (a[1] - b[1]) * 110574)
def en_ruta(lon, lat):
    kx, mejor = 111320 * math.cos(math.radians(lat)), (1e9, 0, 0)
    for t in TRAZAS:
        for (x1, y1, m1), (x2, y2, m2) in zip(t['linea'], t['linea'][1:]):
            ax, ay, dx, dy = (x1 - lon) * kx, (y1 - lat) * 110574, (x2 - x1) * kx, (y2 - y1) * 110574
            q = dx * dx + dy * dy; k = max(0, min(1, -(ax * dx + ay * dy) / q)) if q else 0
            d = math.hypot(ax + k * dx, ay + k * dy)
            if d < mejor[0]: mejor = (d, t['n'], (m1 + k * (m2 - m1)) / 1000)
    return mejor

GENERICAS = set('hotel hostal hostel pension albergue apartamentos apartamento turisticos turistico rustico rural camping restaurante bar cafe cafeteria taberna cerveceria parrillada marisqueria pizzeria casa a o as os de da do das dos d la el los las del en fisterra finisterre muxia laxe camarinas malpica corme ponteceso'.split())
def llana(s): return re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFD', s.lower().replace('’', ' ').replace("'", ' ')).encode('ascii', 'ignore').decode())
def claves(s): p = llana(s).split(); return frozenset(x for x in p if x not in GENERICAS) or frozenset(p)
def igual(a, b):
    A, B = claves(a), claves(b)
    return A == B or (min(len(A), len(B)) >= 2 and (A <= B or B <= A)) or ''.join(sorted(A)) == ''.join(sorted(B))
def contenido(a, b): A, B = claves(a), claves(b); return A <= B or B <= A
def parecido(a, b): return difflib.SequenceMatcher(None, ' '.join(sorted(claves(a))), ' '.join(sorted(claves(b)))).ratio() > 0.85
def titulo(s):
    s = re.sub(r'\s+', ' ', s.replace('*', '')).strip()
    if s == s.upper():
        menudas = {'de', 'da', 'do', 'das', 'dos', 'e', 'y', 'del', 'la', 'el', 'en', 'al'}; articulos = {'a', 'o', 'as', 'os'}; P = s.lower().split()
        s = ' '.join(p if i and (p in menudas or p in articulos and P[i - 1] not in GENERICAS) else re.sub(r"(^|['’´.\-(])(\w)", lambda m: m[1] + m[2].upper(), p) for i, p in enumerate(P))
    for a, b in (('Pension ', 'Pensión '), ('Turistic', 'Turístic'), ('Nautico', 'Náutico'), ('Xxi', 'XXI'), ('Pizzeria', 'Pizzería'), ('Cerveceria', 'Cervecería'), ('Cafeteria', 'Cafetería')): s = s.replace(a, b)
    return s
def tel(v): return list(dict.fromkeys(t[-9:] for t in (re.sub(r'\D', '', x) for x in re.split(r'[;,/]', v or '')) if len(t) >= 9 and t[-9] in '6789'))

def clase_turismo(x):
    t = x['tipo']; n = re.search(r'(\d) ?(?:ª |º )?(estrellas?|Estrellas?)', t); est = f" de {n[1]} estrella{'s' if n[1] != '1' else ''}" if n else ''
    c = x['cat']
    if c == 'hoteles': return 'Hotel' + est
    if c == 'pensiones': return 'Pensión' + est
    if c == 'turismo-rural': return 'Casa rural'
    if c == 'albergues': return 'Albergue público' if 'Xacobeo' in t else 'Albergue'
    if c == 'campings': return 'Camping'
    if c == 'apartamentos': return 'Apartamentos'
    return 'Restaurante'
CLASE_OSM = {'hotel': ('dormir', 'Hotel'), 'hostel': ('dormir', 'Albergue'), 'guest_house': ('dormir', 'Pensión o casa de huéspedes'), 'apartment': ('dormir', 'Apartamentos'), 'camp_site': ('dormir', 'Camping'),
             'restaurant': ('comer', 'Restaurante'), 'fast_food': ('comer', 'Comida rápida'), 'bar': ('bar', 'Bar'), 'pub': ('bar', 'Bar'), 'cafe': ('bar', 'Café'),
             'bakery': ('pan', 'Panadería'), 'supermarket': ('pan', 'Supermercado'), 'convenience': ('pan', 'Tienda'), 'drinking_water': ('agua', 'Fuente'),
             'pharmacy': ('salud', 'Farmacia'), 'clinic': ('salud', 'Centro de salud'), 'taxi': ('taxi', 'Parada de taxis'), 'bus_station': ('taxi', 'Parada de autobús'), 'atm': ('dinero', 'Cajero'), 'bank': ('dinero', 'Banco')}

def reunir(T, O):
    L = []
    for e in O:
        t = e['tags']; k = next((t[c] for c in ('tourism', 'amenity', 'shop') if t.get(c) in CLASE_OSM), None)
        if not k: continue
        tipo, clase = CLASE_OSM[k]; n = t.get('name:gl') or t.get('name')
        if tipo in ('dormir', 'comer', 'bar') and (not n or 'provisional' in n): continue
        if tipo == 'dormir':
            if re.match(r'pensi[oó]n', n, re.I): clase = 'Pensión'
            elif re.match('hostal', n, re.I): clase = 'Hostal'
            elif re.search('rural', n, re.I): clase = 'Casa rural'
        if k == 'pharmacy': n = None  # OSM trae el nombre de quien la lleva; aquí basta con saber que hay farmacia
        if k == 'atm' or k == 'bank': n = n or t.get('operator')
        if k == 'taxi' or k == 'bus_station': n = None
        p = (e['lon'], e['lat']) if 'lon' in e else (e['center']['lon'], e['center']['lat'])
        calle = ' '.join(x for x in (t.get('addr:street'), t.get('addr:housenumber')) if x)
        L.append(dict(id='o' + e['type'][0] + str(e['id']), n=titulo(n) if n else clase, t=tipo, c=clase, x=p, tel=tel(t.get('phone') or t.get('contact:phone') or t.get('contact:mobile')), web=t.get('website') or t.get('contact:website'), dir=calle or None, f='O'))
    for x in T:
        y = dict(id='t' + x['id'], n=titulo(x['nombre']), t='comer' if x['cat'] == 'restaurantes' else 'dormir', c=clase_turismo(x), x=(x['lon'], x['lat']) if 'lat' in x else None, tel=tel(';'.join(x.get('tel') or [])), web=x.get('web'), dir=None, f='T', con=x['concello'])
        grupo = ('dormir',) if y['t'] == 'dormir' else ('comer', 'bar')
        def pega(o):
            if o['t'] not in grupo or o['f'] != 'O': return False
            cerca = metros(o['x'], y['x']) if y['x'] else 0
            return bool(set(o['tel']) & set(y['tel'])) and cerca < 1500 or (igual(o['n'], y['n']) and (cerca < 1500 if y['x'] else CONCELLO[pueblo(o['x'])] == y['con'])) or bool(y['x']) and (cerca < 200 and parecido(o['n'], y['n']) or cerca < 80 and contenido(o['n'], y['n']))
        o = next((o for o in L if pega(o)), None)
        if o:  # mismo sitio: posición y nombre de OSM, categoría y contacto del registro
            y.update(x=o['x'], n=o['n'], tel=list(dict.fromkeys(y['tel'] + o['tel']))[:3], web=y['web'] or o['web'], dir=o['dir'], f='TO'); L.remove(o)
        L.append(y)
    return L

def main(carpeta):
    os.makedirs(carpeta, exist_ok=True)
    O, T = cache(carpeta, 'osm-elementos.json', osm), cache(carpeta, 'turismo.json', turismo)
    antes = json.load(open(SALIDA)) if os.path.exists(SALIDA) else {}  # los enlaces a la web oficial están puestos a mano: se conservan
    viejo = {s['id']: s for s in antes.get('servicios', [])}
    R, vistos = [], {}
    for s in reunir(T, O):
        if not s['x']: print('sin posición:', s['n'], s.get('con')); continue
        d, e, km = en_ruta(*s['x'])
        if d > LEJOS: continue
        s.update(e=e, km=round(km, 1), d=int(round(d, -1)), p=pueblo(s['x']), x=[round(v, 5) for v in s['x']])
        if s['p'] == 'nemina' and e == 8 and km > 3: s['p'] = 'lires'  # al otro lado de la ría
        if s['web'] and not re.match('https?://', s['web']): s['web'] = 'https://' + s['web']
        k = (s['p'], s['t'], claves(s['n'])) if s['t'] in ('dormir', 'comer', 'bar', 'dinero', 'taxi') else (s['id'],)
        if s['t'] == 'agua' and any(o['t'] == 'agua' and metros(o['x'], s['x']) < 60 for o in R): continue
        o = vistos.get(k) or next((o for o in R if o['t'] == s['t'] and s['t'] in ('dormir', 'comer', 'bar') and 'O' in (o['f'], s['f']) and metros(o['x'], s['x']) < 60 and contenido(o['n'], s['n'])), None)
        if o:  # repetido dentro de la misma fuente
            o.update({a: s[a] for a in ('tel', 'web') if s[a] and not o.get(a)}); continue
        if s['id'] in viejo and viejo[s['id']].get('of'): s['of'] = viejo[s['id']]['of']
        vistos[k] = s; s.pop('con', None); R.append({a: b for a, b in s.items() if b not in (None, [], '')})
    orden = list(PUEBLOS)
    R.sort(key=lambda s: (orden.index(s['p']), s['t'], s['d'], s['n']))
    json.dump({'fecha': time.strftime('%Y-%m-%d', time.localtime(os.path.getmtime(os.path.join(carpeta, 'osm-elementos.json')))), 'servicios': R, 'solo': antes.get('solo', [])}, open(SALIDA, 'w'), ensure_ascii=False, indent=0)
    print(len(R), 'servicios')

if __name__ == '__main__': main(sys.argv[1])
