// Mapa 3D con MapLibre. Este módulo (y la librería) solo se descarga cuando hace falta.
import { Map as Mapa, Marker, LngLat, NavigationControl, addProtocol, setWorkerUrl, type GeoJSONSource, type StyleSpecification, type CameraOptions } from 'maplibre-gl';
import hoja from 'maplibre-gl/dist/maplibre-gl.css?url'; // como enlace, para que Astro no la adelante a la carga inicial
import obrero from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { bajoElDedo, enTraza, interiorMarca, rotular, TIPO, verPunto, type Punto, type Traza } from './geo';

/** Desde este acercamiento los carteles de pueblo dejan paso a cada servicio suelto. */
const CERCA = 12.6;
const EXAGERACION = 1.35; // La misma que lleva calculada la altura de cámara de vuelo/N.json
/** Rumbo de cada encuadre. El Camiño entero se mira desde el mar en apaisado y desde el sur en vertical. */
const RUMBO = [132, 0, 20, 0, 30, 25, 60, 75, 80];
interface Vuelo { paso: number; total: number; v: number[][] }
export interface Opciones { lienzo: HTMLElement; base: string; trazas: Traza[]; todas: Traza[]; puntos: Punto[]; etapa: number; quieto: boolean; /** Con ratón, en medio de una página: la rueda sigue bajando la página salvo que se pulse Ctrl. */ conCtrl: boolean; /** Qué puntos quiere ver la persona. */ ve(p: Punto): boolean; alPulsar(p: Punto, el: HTMLElement): void; alTocar(): void }

let registrado = false;
function teselas(base: string, indices: Record<string, Record<string, Record<string, number[]>>>) {
  if (registrado) return;
  registrado = true;
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = hoja;
  document.head.prepend(css);
  setWorkerUrl(new URL(obrero, location.href).href);
  // Solo se piden las teselas que existen: donde no hay detalle, MapLibre usa la del nivel anterior, sin errores 404.
  for (const [capa, ind] of Object.entries(indices)) {
    const hay = new Set(Object.entries(ind).flatMap(([z, o]) => Object.entries(o).flatMap(([x, ys]) => ys.map((y) => `${z}/${x}/${y}`))));
    addProtocol(capa, async (p, corte) => {
      const k = p.url.slice(capa.length + 3);
      if (!hay.has(k)) throw new Error('sin-tesela');
      const r = await fetch(`${base}/mapa/${capa}/${k}.webp`, { signal: corte.signal });
      if (!r.ok) throw new Error(`${capa} ${r.status}`);
      return { data: await r.arrayBuffer() };
    });
  }
}

function estilo(base: string, trazas: Traza[], etapa: number): StyleSpecification {
  const css = getComputedStyle(document.documentElement), c = (v: string) => css.getPropertyValue(`--${v}`).trim();
  const lejos = '#085d71'; // el mar abierto de las teselas de grabado
  const ancho = (a: number, b: number, d: number) => ['interpolate', ['linear'], ['zoom'], 9, a, 13, b, 16, d] as never;
  const mar = (d: number, op: unknown) => ({ id: `mar-${d}`, type: 'fill', source: 'mar', filter: ['==', ['get', 'd'], d], layout: { visibility: 'none' }, paint: { 'fill-color': d ? '#0d3d4f' : c('mar-hondo'), 'fill-opacity': op, 'fill-antialias': false } }) as never;
  return {
    version: 8,
    sources: {
      relieve: { type: 'raster-dem', tiles: ['relieve://{z}/{x}/{y}'], tileSize: 512, minzoom: 8, maxzoom: 13, encoding: 'terrarium' },
      grabado: { type: 'raster', tiles: ['grabado://{z}/{x}/{y}'], tileSize: 512, minzoom: 8, maxzoom: 14 },
      foto: { type: 'raster', tileSize: 256, minzoom: 6, maxzoom: 19, bounds: [-9.9, 42.5, -8, 43.7], tiles: ['https://www.ign.es/wmts/pnoa-ma?layer=OI.OrthoimageCoverage&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/jpeg&TileMatrix={z}&TileCol={x}&TileRow={y}'] },
      mar: { type: 'geojson', data: `${base}/mapa/mar.geojson` },
      trazas: { type: 'geojson', data: { type: 'FeatureCollection', features: trazas.map((t) => ({ type: 'Feature', properties: { n: t.n }, geometry: { type: 'LineString', coordinates: t.linea.map((p) => p.slice(0, 2)) } })) } },
    },
    terrain: { source: 'relieve', exaggeration: EXAGERACION },
    sky: { 'sky-color': c('mar-palido'), 'horizon-color': c('toxo-palido'), 'fog-color': '#9cc9d1', 'sky-horizon-blend': 0.5, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.8, 'atmosphere-blend': 0 },
    layers: [
      { id: 'fondo', type: 'background', paint: { 'background-color': lejos } },
      { id: 'grabado', type: 'raster', source: 'grabado', paint: { 'raster-fade-duration': 120 } },
      { id: 'foto', type: 'raster', source: 'foto', layout: { visibility: 'none' }, paint: { 'raster-saturation': 0.12 } },
      mar(0, ['interpolate', ['linear'], ['zoom'], 12.7, 1, 13.4, 0]), mar(500, 0.45), mar(700, 0.7), mar(900, 1),
      { id: 'otras-borde', type: 'line', source: 'trazas', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': c('tinta'), 'line-width': ancho(3.4, 6, 8) } },
      { id: 'otras', type: 'line', source: 'trazas', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': c('espuma'), 'line-width': ancho(1.6, 2.8, 3.6) } },
      { id: 'etapa-borde', type: 'line', source: 'trazas', filter: filtro(etapa), layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': c('tinta'), 'line-width': ancho(7.5, 13, 18) } },
      { id: 'etapa', type: 'line', source: 'trazas', filter: filtro(etapa), layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': c('lima'), 'line-width': ancho(4, 7, 10) } },
    ],
  };
}
/** Icono de un servicio dibujado para el lienzo: una placa cuadrada, para que no se confunda con los lugares, que son redondos. */
function placa(tipo: string, mar: string, espuma: string) {
  const l = 56, c = document.createElement('canvas'), g = c.getContext('2d')!, d = document.querySelector(`#mapa-${tipo} path`)?.getAttribute('d') ?? '';
  c.width = c.height = l;
  g.fillStyle = espuma; g.beginPath(); g.roundRect(1, 1, l - 2, l - 2, 16); g.fill();
  g.fillStyle = mar; g.beginPath(); g.roundRect(5, 5, l - 10, l - 10, 12); g.fill();
  g.fillStyle = espuma; g.translate(11, 11); g.scale(34 / 24, 34 / 24); g.fill(new Path2D(d), 'evenodd');
  return g.getImageData(0, 0, l, l);
}
const filtro = (n: number) => (n ? ['==', ['get', 'n'], n] : ['>', ['get', 'n'], 0]) as never;
export function marcar(el: HTMLElement, p: Punto, quieto: boolean) {
  const d = el.querySelector<HTMLElement>('.destello');
  if (!d || !p.ms || quieto) return;
  // Cadencia real de la luz: encendida, apagada, encendida… Solo mientras alguien se fija en el faro.
  const total = p.ms.reduce((a, b) => a + b, 0), k: Keyframe[] = [];
  let t = 0;
  p.ms.forEach((m, i) => { const o = i % 2 ? 0 : 1; k.push({ offset: t / total, opacity: o }, { offset: Math.min(1, (t + Math.max(m, i % 2 ? 0 : 160) - 1) / total), opacity: o }); t += m; });
  k.sort((a, b) => a.offset! - b.offset!);
  let luz: Animation | undefined;
  const lucir = (iterations: number) => { luz?.cancel(); luz = d.animate(k, { duration: total, iterations }); };
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lucir(Infinity); });
  el.addEventListener('pointerleave', () => { if (!el.classList.contains('elegida')) luz?.cancel(); });
  el.addEventListener('elegida', () => lucir(2));
}

export async function crear(o: Opciones) {
  const json = (r: string) => fetch(`${o.base}/mapa/${r}`).then((x) => { if (!x.ok) throw new Error(r); return x.json(); });
  const [relieve, grabado] = await Promise.all([json('relieve/indice.json'), json('grabado/indice.json')]);
  teselas(o.base, { relieve, grabado });
  let etapa = o.etapa, vuelo: Vuelo | null = null, cuadro = 0, foto = false;
  const dpr = Math.min(devicePixelRatio || 1, 2);

  const limites = (n: number) => { const l = o.todas[n].linea, x = l.map((p) => p[0]), y = l.map((p) => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] as [number, number, number, number]; };
  const vista = (n: number) => {
    const e = o.lienzo.clientWidth < 640;
    return { hueco: e ? { arriba: n ? 100 : 124, abajo: 70, lado: 40 } : { arriba: n ? 116 : 130, abajo: 84, lado: 110 }, pitch: e ? 38 : n ? 52 : 44, bearing: e && !n ? 18 : RUMBO[n] };
  };

  const mapa = new Mapa({
    container: o.lienzo, style: estilo(o.base, o.trazas, etapa), bounds: limites(etapa), fitBoundsOptions: { padding: 40, pitch: vista(etapa).pitch, bearing: vista(etapa).bearing },
    minZoom: 8.2, maxZoom: 16.5, maxPitch: 78, maxBounds: [-9.95, 42.5, -8.05, 43.72], pixelRatio: dpr, attributionControl: false, cooperativeGestures: o.conCtrl,
    locale: { 'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa', 'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl y la rueda para acercar', 'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ y la rueda para acercar', 'NavigationControl.ZoomIn': 'Acercar', 'NavigationControl.ZoomOut': 'Alejar', 'NavigationControl.ResetBearing': 'Girar al norte', 'Map.Title': 'Mapa 3D' },
  });
  // Dos dedos arriba o abajo inclinan el mapa. La librería exige ponerlos en horizontal y un arranque casi perfecto;
  // aquí basta con que vayan a la par y más en vertical que de lado. Si se separan o giran, es acercar o rotar.
  let inclina: boolean | undefined;
  o.lienzo.addEventListener('touchstart', () => { inclina = undefined; }, { passive: true, capture: true });
  mapa.touchPitch.gestureBeginsVertically = (a, b) => {
    if (inclina !== undefined) return inclina;
    const x = Math.abs(a.x + b.x) / 2, y = Math.abs(a.y + b.y) / 2, abre = Math.hypot(a.x - b.x, a.y - b.y), lento = Math.min(a.mag(), b.mag()), veloz = Math.max(a.mag(), b.mag());
    if (Math.max(x, y, abre) < 7 || (lento < 2 && veloz < 18)) return undefined; // aún no se sabe
    return (inclina = y > x && y > abre);
  };
  /** Cámara que llena el hueco libre con la traza. Se calcula proyectando los puntos: la caja del mapa, girada, dejaría mucho mar vacío. */
  const camaraDe = (n: number): CameraOptions => {
    const { hueco, pitch, bearing } = vista(n), W = o.lienzo.clientWidth, H = o.lienzo.clientHeight, l = o.todas[n].linea, salto = Math.ceil(l.length / 160);
    const puntos = [...l.filter((_, i) => i % salto === 0), l[l.length - 1], ...(n ? [] : o.puntos.filter((p) => p.clase === 'faro').map((p) => p.coords))];
    const antes = { center: mapa.getCenter(), zoom: mapa.getZoom(), pitch: mapa.getPitch(), bearing: mapa.getBearing() }, [x0, y0, x1, y1] = limites(n);
    mapa.jumpTo({ center: [(x0 + x1) / 2, (y0 + y1) / 2], zoom: 10, pitch, bearing });
    for (let i = 0; i < 6; i++) {
      const q = puntos.map((p) => mapa.project([p[0], p[1]])), xs = q.map((p) => p.x), ys = q.map((p) => p.y);
      const a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
      const zoom = mapa.getZoom() + Math.log2(Math.min((W - 2 * hueco.lado) / (b - a), (H - hueco.arriba - hueco.abajo) / (d - c)));
      mapa.jumpTo({ center: mapa.unproject([(a + b) / 2, (c + d) / 2 + (hueco.abajo - hueco.arriba) / 2]), zoom: Math.min(zoom, 13.6) });
    }
    const r = { center: mapa.getCenter(), zoom: mapa.getZoom(), pitch, bearing };
    mapa.jumpTo(antes);
    return r;
  };
  mapa.on('error', (e) => { const m = String(e.error?.message ?? ''); if (!/sin-tesela|abort/i.test(m)) console.warn('Mapa:', m); });
  mapa.addControl(new NavigationControl({ visualizePitch: true }), 'bottom-right');
  await new Promise<void>((bien, mal) => { const t = setTimeout(() => mal(new Error('El mapa tarda demasiado')), 45000); mapa.once('load', () => { clearTimeout(t); bien(); }); });

  const crearMarca = (p: Punto): { p: Punto; el: HTMLElement; m: Marker; puesta: boolean } => {
    const el = document.createElement(p.url ? 'button' : 'span');
    el.className = `marca m-${p.clase}`; el.innerHTML = interiorMarca(p);
    if (el instanceof HTMLButtonElement) { el.type = 'button'; el.setAttribute('aria-label', `${TIPO[p.tipo] ?? 'Lugar'}: ${p.nombre}`); el.dataset.punto = p.id; el.onclick = (ev) => { ev.stopPropagation(); const cual = bajoElDedo(ev, el, marcas.filter((x) => x.puesta && x.p.url).map((x) => x.el)); o.alPulsar(marcas.find((x) => x.p.id === cual.dataset.punto)?.p ?? p, cual); }; marcar(el, p, o.quieto); }
    const m = new Marker({ element: el, anchor: 'center', opacityWhenCovered: p.clase === 'faro' ? '0.45' : '0.2' }).setLngLat(p.coords);
    return { p, el, m, puesta: false };
  };
  const marcas = o.puntos.map(crearMarca);
  const yo = document.createElement('span');
  yo.className = 'caminante';
  const caminante = new Marker({ element: yo, opacityWhenCovered: '0.7' }).setLngLat(enTraza(o.todas[etapa], 0)).addTo(mapa);
  const colocar = (salen = false) => { for (const x of marcas) { const si = verPunto(x.p, etapa) && o.ve(x.p); if (si !== x.puesta) { if (si) { x.el.classList.toggle('sale', salen); x.m.addTo(mapa); } else x.m.remove(); x.puesta = si; } } };
  const detalle = () => { const z = mapa.getZoom(); o.lienzo.classList.toggle('de-lejos', z < 11.2); o.lienzo.classList.toggle('muy-lejos', z < 9.7); o.lienzo.classList.toggle('de-cerca', z >= CERCA); };
  mapa.on('zoom', detalle); detalle();

  const rotulos = () => rotular(marcas.filter((x) => x.puesta && !(x.p.clase === 'pueblo' && mapa.getZoom() >= CERCA)).map((x) => ({ el: x.el, ...(({ x: px, y: py }) => ({ x: px, y: py }))(mapa.project(x.p.coords)) })), o.lienzo.clientWidth);
  let ultima = 0;
  mapa.on('move', () => { const t = performance.now(); if (t - ultima > 200) { ultima = t; rotulos(); } });
  mapa.on('moveend', rotulos);

  /* ---------- servicios ---------- */
  let sueltos: Punto[] = [];
  // Una sola marca para el servicio elegido y otra para el que asoma al pasar el ratón
  const senal = (clase: string) => { const el = document.createElement('span'); el.className = `marca m-servicio ${clase}`; const m = new Marker({ element: el, opacityWhenCovered: '0.6' }); return { el, poner(p: Punto | null) { if (p) { el.innerHTML = interiorMarca(p); m.setLngLat(p.coords).addTo(mapa); } else m.remove(); return el; } }; };
  const elegido = senal('elegida'), asomo = senal('asoma');
  const bajo = (q: { x: number; y: number }, r: number) => {
    if (!mapa.getLayer('servicios')) return;
    const f = mapa.queryRenderedFeatures([[q.x - r, q.y - r], [q.x + r, q.y + r]], { layers: ['servicios'] }).map((x) => sueltos[x.properties.i]);
    const lejos = (p: Punto) => { const a = mapa.project(p.coords); return Math.hypot(a.x - q.x, a.y - q.y); };
    return f.sort((a, b) => lejos(a) - lejos(b))[0];
  };
  mapa.on('click', (e) => { const p = bajo(e.point, 12); if (p) { asomo.poner(null); o.alPulsar(p, elegido.poner(p)); } });
  let asomado: Punto | undefined;
  mapa.on('mousemove', (e) => { const p = bajo(e.point, 2); if (p === asomado) return; asomado = p; mapa.getCanvas().style.cursor = p ? 'pointer' : ''; asomo.poner(p ?? null); });
  const filtraServicios = () => {
    if (!mapa.getLayer('servicios')) return;
    (mapa.getSource('servicios') as GeoJSONSource).setData({ type: 'FeatureCollection', features: sueltos.flatMap((p, i) => (verPunto(p, etapa) && o.ve(p) ? [{ type: 'Feature' as const, properties: { i, t: p.tipo, d: p.servicio!.d }, geometry: { type: 'Point' as const, coordinates: p.coords } }] : [])) });
  };

  const suelta = () => mapa.setCenterClampedToGround(true);
  for (const e of ['dragstart', 'rotatestart', 'pitchstart', 'wheel'] as const) mapa.on(e, (ev) => { if ((ev as { originalEvent?: Event }).originalEvent) { suelta(); o.alTocar(); } });

  const camara = (m: number): CameraOptions => {
    const { paso, v } = vuelo!, x = Math.min(Math.max(m, 0) / paso, v.length - 1.001), i = Math.floor(x), t = x - i, a = v[i], b = v[i + 1], q = a.map((n, k) => n + (b[k] - n) * t);
    return mapa.calculateCameraOptionsFromTo(new LngLat(q[0], q[1]), q[2], new LngLat(q[3], q[4]), q[5]);
  };
  const parar = () => { cancelAnimationFrame(cuadro); cuadro = 0; };
  colocar(); mapa.jumpTo(camaraDe(etapa)); rotulos();

  return {
    mapa,
    posicion: (m: number) => caminante.setLngLat(enTraza(o.todas[etapa], m)),
    /** Vuelve a preguntar qué puntos se ven, porque han cambiado los filtros. */
    filtrar() { colocar(true); filtraServicios(); rotulos(); },
    /** Añade los pueblos, como carteles, y sus servicios, como placas que se van repartiendo el sitio al acercarse. */
    servicios(pueblos: Punto[], todos: Punto[]) {
      if (sueltos.length) return;
      sueltos = todos;
      const css = getComputedStyle(document.documentElement);
      for (const t of new Set(todos.map((p) => p.tipo))) mapa.addImage(`sv-${t}`, placa(t, css.getPropertyValue('--mar').trim(), css.getPropertyValue('--espuma').trim()), { pixelRatio: 2 });
      mapa.addSource('servicios', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      mapa.addLayer({ id: 'servicios', type: 'symbol', source: 'servicios', minzoom: CERCA, layout: { 'icon-image': ['concat', 'sv-', ['get', 't']], 'icon-size': ['interpolate', ['linear'], ['zoom'], CERCA, 0.8, 14.5, 1], 'icon-overlap': ['step', ['zoom'], 'never', 15.6, 'always'], 'icon-padding': 1, 'symbol-sort-key': ['get', 'd'] } });
      marcas.push(...pueblos.map(crearMarca));
    },
    /** Marca un servicio suelto, o quita la marca. */
    senalar: (p: Punto | null) => elegido.poner(p),
    elemento: (id: string) => marcas.find((x) => x.p.id === id)?.el,
    aspecto(f: boolean) {
      foto = f;
      mapa.setLayoutProperty('grabado', 'visibility', foto ? 'none' : 'visible');
      for (const l of ['foto', 'mar-0', 'mar-500', 'mar-700', 'mar-900']) mapa.setLayoutProperty(l, 'visibility', foto ? 'visible' : 'none');
    },
    encuadrar(n: number, seco = false) {
      parar(); suelta();
      if (n !== etapa) { etapa = n; vuelo = null; for (const l of ['etapa', 'etapa-borde']) mapa.setFilter(l, filtro(n)); colocar(); filtraServicios(); caminante.setLngLat(enTraza(o.todas[n], 0)); }
      mapa.easeTo({ ...camaraDe(n), duration: seco || o.quieto ? 0 : 1600 });
    },
    /** `hueco` separa el punto del centro, en píxeles, para que la ficha no lo tape. */
    acercar(p: Punto, hueco: [number, number]) { suelta(); const c = { center: p.coords, zoom: Math.max(mapa.getZoom(), { servicio: 15.2, pueblo: 14.8 }[p.clase as string] ?? 14.3), pitch: p.clase === 'servicio' || p.clase === 'pueblo' ? 48 : 62, offset: hueco }; if (o.quieto) mapa.easeTo({ ...c, duration: 0 }); else mapa.flyTo(c); },
    /** Coloca la cámara de vuelo en el metro `m`, sin animar. */
    async mirar(m: number) { vuelo ??= await json(`vuelo/${etapa}.json`); mapa.stop(); mapa.setCenterClampedToGround(false); mapa.jumpTo(camara(m)); },
    async volar(desde: number, ritmo: () => number, alAvanzar: (m: number) => void, alAcabar: () => void, entrar: boolean) {
      parar();
      vuelo ??= (await json(`vuelo/${etapa}.json`)) as Vuelo;
      const total = vuelo.total, base = etapa ? 280 : 1500, medidas: number[] = [];
      let m = desde, antes = 0, ajustado = false;
      mapa.setCenterClampedToGround(false);
      const vuela = (t: number) => {
        const dt = antes ? t - antes : 16;
        antes = t;
        // En equipos lentos se baja la resolución una vez, antes que dejar el vuelo a tirones
        if (!ajustado && medidas.push(dt) === 40) { ajustado = true; if (medidas.sort((a, b) => a - b)[24] > 42 && dpr > 0.8) mapa.setPixelRatio(Math.max(0.75, dpr * 0.6)); }
        m = Math.min(total, m + (Math.min(dt, 90) / 1000) * base * ritmo());
        mapa.jumpTo(camara(m)); alAvanzar(m);
        if (m >= total) { cuadro = 0; alAcabar(); } else cuadro = requestAnimationFrame(vuela);
      };
      if (!entrar) { cuadro = requestAnimationFrame(vuela); return; }
      const esta = (cuadro = requestAnimationFrame(() => {}));
      mapa.easeTo({ ...camara(m), duration: 1800 });
      mapa.once('moveend', () => { if (cuadro === esta) cuadro = requestAnimationFrame(vuela); });
    },
    parar() { parar(); mapa.stop(); },
  };
}
export type Visor3D = Awaited<ReturnType<typeof crear>>;
