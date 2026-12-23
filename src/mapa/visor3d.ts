// Mapa 3D con MapLibre. Este módulo (y la librería) solo se descarga cuando hace falta.
import { Map as Mapa, Marker, LngLat, NavigationControl, addProtocol, setWorkerUrl, type StyleSpecification, type CameraOptions } from 'maplibre-gl';
import hoja from 'maplibre-gl/dist/maplibre-gl.css?url'; // como enlace, para que Astro no la adelante a la carga inicial
import obrero from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { bajoElDedo, enTraza, interiorMarca, rotular, TIPO, verPunto, type Punto, type Traza } from './geo';

const EXAGERACION = 1.35; // La misma que lleva calculada la altura de cámara de vuelo/N.json
/** Rumbo de cada encuadre. El Camiño entero se mira desde el mar en apaisado y desde el sur en vertical. */
const RUMBO = [132, 0, 20, 0, 30, 25, 60, 75, 80];
interface Vuelo { paso: number; total: number; v: number[][] }
export interface Opciones { lienzo: HTMLElement; base: string; trazas: Traza[]; todas: Traza[]; puntos: Punto[]; etapa: number; quieto: boolean; dosDedos: boolean; alPulsar(p: Punto, el: HTMLElement): void; alTocar(): void }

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
    minZoom: 8.2, maxZoom: 16.5, maxPitch: 78, maxBounds: [-9.95, 42.5, -8.05, 43.72], pixelRatio: dpr, attributionControl: false, cooperativeGestures: o.dosDedos,
    locale: { 'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa', 'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl y la rueda para acercar', 'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ y la rueda para acercar', 'NavigationControl.ZoomIn': 'Acercar', 'NavigationControl.ZoomOut': 'Alejar', 'NavigationControl.ResetBearing': 'Girar al norte', 'Map.Title': 'Mapa 3D' },
  });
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

  const marcas: { p: Punto; el: HTMLElement; m: Marker; puesta: boolean }[] = o.puntos.map((p) => {
    const el = document.createElement(p.url ? 'button' : 'span');
    el.className = `marca m-${p.clase}`; el.innerHTML = interiorMarca(p);
    if (el instanceof HTMLButtonElement) { el.type = 'button'; el.setAttribute('aria-label', `${TIPO[p.tipo] ?? 'Lugar'}: ${p.nombre}`); el.dataset.punto = p.id; el.onclick = (ev) => { ev.stopPropagation(); const cual = bajoElDedo(ev, el, marcas.filter((x) => x.puesta && x.p.url).map((x) => x.el)); o.alPulsar(o.puntos.find((x) => x.id === cual.dataset.punto) ?? p, cual); }; marcar(el, p, o.quieto); }
    const m = new Marker({ element: el, anchor: 'center', opacityWhenCovered: p.clase === 'faro' ? '0.45' : '0.2' }).setLngLat(p.coords);
    return { p, el, m, puesta: false };
  });
  const yo = document.createElement('span');
  yo.className = 'caminante';
  const caminante = new Marker({ element: yo, opacityWhenCovered: '0.7' }).setLngLat(enTraza(o.todas[etapa], 0)).addTo(mapa);
  const oculta = new Set<string>();
  const colocar = () => { for (const x of marcas) { const si = verPunto(x.p, etapa) && !oculta.has(x.p.clase === 'historia' ? 'lugar' : x.p.clase); if (si !== x.puesta) { if (si) x.m.addTo(mapa); else x.m.remove(); x.puesta = si; } } };
  const detalle = () => { const z = mapa.getZoom(); o.lienzo.classList.toggle('de-lejos', z < 11.2); o.lienzo.classList.toggle('muy-lejos', z < 9.7); };
  mapa.on('zoom', detalle); detalle();

  const rotulos = () => rotular(marcas.filter((x) => x.puesta).map((x) => ({ el: x.el, ...(({ x: px, y: py }) => ({ x: px, y: py }))(mapa.project(x.p.coords)) })), o.lienzo.clientWidth);
  let ultima = 0;
  mapa.on('move', () => { const t = performance.now(); if (t - ultima > 200) { ultima = t; rotulos(); } });
  mapa.on('moveend', rotulos);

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
    capa(nombre: 'faro' | 'lugar', si: boolean) { if (si) oculta.delete(nombre); else oculta.add(nombre); colocar(); rotulos(); },
    aspecto(f: boolean) {
      foto = f;
      mapa.setLayoutProperty('grabado', 'visibility', foto ? 'none' : 'visible');
      for (const l of ['foto', 'mar-0', 'mar-500', 'mar-700', 'mar-900']) mapa.setLayoutProperty(l, 'visibility', foto ? 'visible' : 'none');
    },
    encuadrar(n: number, seco = false) {
      parar(); suelta();
      if (n !== etapa) { etapa = n; vuelo = null; for (const l of ['etapa', 'etapa-borde']) mapa.setFilter(l, filtro(n)); colocar(); caminante.setLngLat(enTraza(o.todas[n], 0)); }
      mapa.easeTo({ ...camaraDe(n), duration: seco || o.quieto ? 0 : 1600 });
    },
    /** `hueco` separa el punto del centro, en píxeles, para que la ficha no lo tape. */
    acercar(p: Punto, hueco: [number, number]) { suelta(); const c = { center: p.coords, zoom: Math.max(mapa.getZoom(), 14.3), pitch: 62, offset: hueco }; if (o.quieto) mapa.easeTo({ ...c, duration: 0 }); else mapa.flyTo(c); },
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
