// Comportamiento del mapa en la página: perfil, ficha, etapas y carga diferida del 3D.
import { cifras, pon } from '../i18n/idiomas';
import { asoma } from '../lib/asoma';
import { altura, areaPerfil, bajoElDedo, ejePerfil, enLamina, enTraza, esc, interiorMarca, laminaHTML, mercator, rotular, unir, verPunto, type Habla, type Lamina, type Punto, type Traza } from './geo';
import { lejania, telefono, type Servicio } from './servicio';
import type { Visor3D } from './visor3d';

interface Datos { base: string; /** dirección de las etapas, sin el número */ etapas: string; laminas: Record<string, Lamina>; puntos: Punto[]; nombres: string[]; completo: boolean; habla: Habla }
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const estrecho = matchMedia('(max-width: 48rem)');
/** Con el dedo, el mapa responde como en una app: uno mueve y dos acercan, giran e inclinan. */
const tactil = matchMedia('(pointer: coarse)');
let pedido: Promise<Traza[]> | undefined;
/** Pueblos con sus servicios; se descarga una vez, cuando alguien los enciende. */
interface Red { pueblos: Punto[]; servicios: Punto[] }
let pedidaRed: Promise<Red> | undefined;

function iniciar(raiz: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const D = JSON.parse($('[data-mapa]').textContent!) as Datos, H = D.habla, T = H.visor, { num } = cifras(H.idioma), n0 = (v: number) => num(v, 0), n1 = (v: number) => num(v, 1);
  const lamina = $('.lamina'), lienzo = $('.lienzo'), aviso = $('.aviso'), ficha = $('.ficha'), barra = $<HTMLInputElement>('.barra'), abrir = $<HTMLButtonElement>('[data-abrir]');
  const volarB = $<HTMLButtonElement>('[data-volar]'), vuelo = $('.en-vuelo'), pausa = $<HTMLButtonElement>('[data-pausa]'), ritmo = $<HTMLSelectElement>('[data-ritmo]');
  let etapa = +raiz.dataset.etapa!, trazas: Traza[] = [], todas: Traza[] = [], t: Traza, m = 0, visor: Visor3D | null = null, cargando: Promise<Visor3D | null> | null = null;
  let estado: 'quieto' | 'vuelo' | 'pausa' = 'quieto', foco: HTMLElement | null = null, abierta: Punto | null = null, red: Red | null = null;
  /** Tipos de lugar apagados (y 'faro') y tipos de servicio encendidos. */
  const apagados = new Set<string>(), encendidos = new Set<string>();

  const listo = (async () => {
    pedido ??= fetch(`${D.base}/mapa/trazas.json`).then((r) => { if (!r.ok) throw new Error('trazas'); return r.json(); });
    trazas = await pedido;
    todas = [unir(trazas), ...trazas];
    t = todas[etapa];
    barra.disabled = false;
  })();
  listo.catch(() => { decir(T.fallaTraza); });

  // Nombres de la lámina 2D
  const rotulos2d = () => {
    if (visor) return;
    const c = $('.escena').getBoundingClientRect();
    rotular([...lamina.querySelectorAll<HTMLElement>('.marca:not(.fuera)')].map((el) => { const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top }; }), c.width);
  };
  raiz.classList.add('viva');
  document.fonts.ready.then(rotulos2d);
  new ResizeObserver(rotulos2d).observe($('.escena'));

  const decir = (s: string) => { aviso.textContent = s; aviso.hidden = !s; };

  /* ---------- posición en el perfil y en el mapa ---------- */
  function poner(metros: number, desdeBarra = false) {
    m = Math.max(0, Math.min(t.km * 1000, metros));
    const x = m / 10 / t.km, texto = pon(T.altitud, { km: n1(m / 1000), m: n0(altura(t, m)) });
    raiz.style.setProperty('--x', `${x}%`);
    raiz.style.setProperty('--y', `${(altura(t, m) / +raiz.dataset.techo!) * 100}%`);
    $('.lectura').innerHTML = `<b>km ${n1(m / 1000)}</b> ${n0(altura(t, m))} m`;
    $('[data-ahora]').textContent = `Km ${n1(m / 1000)} · ${n0(altura(t, m))} m`;
    raiz.classList.add('con-posicion');
    if (!desdeBarra) barra.value = String(Math.round(m));
    barra.setAttribute('aria-valuetext', texto);
    const c = enTraza(t, m), yo = lamina.querySelector<HTMLElement>('.caminante');
    if (yo) { const [x0, y0, w, h] = D.laminas[etapa], [a, b] = mercator(c); yo.hidden = false; yo.style.left = `${((a - x0) / w) * 100}%`; yo.style.top = `${((b - y0) / h) * 100}%`; }
    visor?.posicion(m);
  }
  const mover = (metros: number, barraSi = false) => { poner(metros, barraSi); if (estado === 'vuelo') pausar(); if (estado === 'pausa') visor?.mirar(m); };
  barra.addEventListener('input', () => { if (t) mover(+barra.value, true); });
  barra.addEventListener('pointermove', (e) => { if (t && estado === 'quieto' && e.pointerType === 'mouse' && !e.buttons) { const r = barra.getBoundingClientRect(); poner(((e.clientX - r.left) / r.width) * t.km * 1000); } });

  /* ---------- ficha de un punto ---------- */
  function cerrar(devolver = true) { if (ficha.hidden) return; ficha.hidden = true; abierta = null; visor?.senalar(null); lamina.querySelector('.m-servicio')?.remove(); raiz.querySelectorAll('.elegida').forEach((x) => x.classList.remove('elegida')); if (devolver) foco?.focus({ preventScroll: true }); foco = null; }
  const cuantos = (pueblo: string, t?: string) => red!.servicios.filter((s) => `pueblo-${s.servicio!.p}` === pueblo && (t ? s.tipo === t : encendidos.has(s.tipo))).length;
  const cuentas = (p: Punto) => [...encendidos].map((t) => [t, cuantos(p.id, t)] as const).filter(([, n]) => n).map(([t, n]) => `${H.clases[t]}: ${n}`);
  const contacto = (s: Servicio, lista: string) => {
    const enlaces = [s.of && `<a href="${esc(s.of)}" rel="noopener">${T.fotosOficial}</a>`, s.web && `<a href="${esc(s.web)}" rel="noopener nofollow">${T.suWeb}</a>`, `<a href="${esc(lista)}">${T.cerca}</a>`].filter(Boolean);
    return `${s.tel ? `<a class="boton llamar" href="tel:+34${s.tel[0]}">${pon(T.llamar, { tel: telefono(s.tel[0], H.idioma) })}</a>` : ''}<p class="enlaces">${enlaces.join('')}</p>`;
  };
  function mostrar(p: Punto, el: HTMLElement) {
    if (estado === 'vuelo') pausar();
    cerrar(false);
    if (p.servicio) el = senalar(p);
    abierta = p; foco = p.servicio ? $('[data-grupo=servicio]') : el; el.classList.add('elegida'); el.dispatchEvent(new Event('elegida'));
    const f = p.fotos ?? [], aqui = p.url === location.pathname;
    ficha.innerHTML = `${f.length ? `<figure><img width="760" height="507" alt="" decoding="async"><figcaption></figcaption>${f.length > 1 ? `<div class="pase"><button type="button" data-foto="-1" aria-label="${T.fotoAnterior}">‹</button><span role="status"></span><button type="button" data-foto="1" aria-label="${T.fotoSiguiente}">›</button></div>` : ''}</figure>` : ''}
<button type="button" class="cerrar" aria-label="${T.cerrar}">✕</button>
<div class="cuerpo-f"><h2 tabindex="-1">${esc(p.nombre)}</h2>
<ul>${(p.servicio ? p.datos! : p.clase === 'pueblo' ? [...p.datos!, ...cuentas(p)] : [H.tipos[p.tipo] ?? T.tipos.otro, ...(p.datos ?? [])]).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${p.texto ? `<p>${esc(p.texto)}</p>` : ''}${p.aviso ? `<p class="ojo">${esc(p.aviso)}</p>` : ''}
${p.servicio ? contacto(p.servicio, p.url!) : ''}${p.url && !aqui && !p.servicio ? `<a class="boton" href="${esc(p.clase === 'pueblo' && encendidos.size === 1 ? p.url.replace('#', `?ver=${[...encendidos][0]}#`) : p.url)}">${p.clase === 'historia' ? T.leerHistoria : p.clase === 'pueblo' ? T.verLista : p.clase === 'faro' ? T.verFaro : p.clase === 'cabo' ? pon(T.verEtapa, { n: p.etapa }) : T.verLugar}</a>` : ''}</div>`;
    if (f.length) {
      const fig = ficha.querySelector('figure')!, img = fig.querySelector('img')!, pie = fig.querySelector('figcaption')!, cuenta = fig.querySelector('.pase span');
      let i = 0;
      const pinta = () => {
        const x = f[i];
        img.src = x.src; img.alt = x.alt;
        if (!quieto.matches) img.decode().then(() => img.animate({ opacity: [0, 1] }, { duration: 260, easing: 'ease-out' }), () => {});
        pie.innerHTML = `${x.nota ? `${esc(x.nota)}. ` : ''}<a href="${esc(x.origen)}" rel="noopener">${pon(T.foto, { autor: esc(x.autor) })}</a>, ${x.licenciaUrl ? `<a href="${esc(x.licenciaUrl)}" rel="noopener license">${esc(x.licencia)}</a>` : esc(x.licencia)}`;
        if (cuenta) cuenta.textContent = pon(T.cuenta, { i: i + 1, n: f.length });
      };
      img.addEventListener('error', () => fig.remove());
      fig.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-foto]'); if (b) { i = (i + +b.dataset.foto! + f.length) % f.length; pinta(); } });
      pinta();
    }
    ficha.querySelector('.cerrar')!.addEventListener('click', () => cerrar());
    ficha.hidden = false; ficha.scrollTop = 0;
    ficha.querySelector('h2')!.focus({ preventScroll: true });
    if (!visor) ficha.scrollIntoView({ block: 'nearest', behavior: quieto.matches ? 'auto' : 'smooth' });
    // El punto queda en el hueco que deja libre la ficha
    acercar(p);
  }
  const acercar = (p: Punto) => { if (estado === 'quieto') { const { offsetWidth: w, offsetHeight: h } = ficha; visor?.acercar(p, w > lienzo.clientWidth * 0.6 ? [0, -h / 2] : [w / 2, 0]); } };
  /** Marca un servicio suelto donde se esté mirando, en el relieve o en la lámina. */
  function senalar(p: Punto) {
    if (visor) return visor.senalar(p);
    const el = document.createElement('span'), [x, y] = enLamina(D.laminas[etapa], p.coords);
    el.className = 'marca m-servicio'; el.style.cssText = `left:${x}%;top:${y}%`; el.innerHTML = interiorMarca(p); lamina.append(el);
    return el;
  }
  const marcaDe = (p: Punto) => visor?.elemento(p.id) ?? lamina.querySelector<HTMLElement>(`[data-punto="${p.id}"]`)!;
  // Las marcas de la lámina son enlaces: con JavaScript abren la ficha en vez de irse de la página
  lamina.addEventListener('click', (e) => {
    const tocada = (e.target as HTMLElement).closest<HTMLElement>('[data-punto]');
    if (!tocada) return;
    const a = bajoElDedo(e, tocada, lamina.querySelectorAll<HTMLElement>('[data-punto]')), p = [...D.puntos, ...(red?.pueblos ?? [])].find((x) => x.id === a.dataset.punto);
    if (!p || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); mostrar(p, a);
  });
  raiz.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!ficha.hidden) cerrar(); else if (estado !== 'quieto') salir(); } });

  /* ---------- ocultar y mostrar el desnivel ---------- */
  const pliega = $<HTMLButtonElement>('[data-desnivel]');
  function plegar(si: boolean) {
    raiz.classList.toggle('sin-desnivel', si);
    pliega.setAttribute('aria-expanded', String(!si));
    pliega.querySelector('span')!.textContent = si ? T.mostrar : T.ocultar;
  }
  // Se recuerda de una etapa a otra
  try { if (localStorage.getItem('desnivel') === 'no') plegar(true); } catch { /* sin almacenamiento, sale siempre */ }
  pliega.addEventListener('click', () => { const si = !raiz.classList.contains('sin-desnivel'); plegar(si); raiz.classList.toggle('desplegado', !si); try { localStorage.setItem('desnivel', si ? 'no' : 'si'); } catch { /* nada que guardar */ } });

  /* ---------- 3D, solo cuando hace falta ---------- */
  const webgl = (exigente: boolean) => { try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: exigente }); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } };
  function sin3d(texto: string) { abrir.hidden = true; raiz.classList.add('sin-3d'); decir(texto); }
  function abrir3d() {
    cargando ??= (async () => {
      abrir.disabled = true; abrir.textContent = T.preparando;
      try {
        await listo;
        const { crear } = await import('./visor3d');
        raiz.classList.add('abriendo'); // el recuadro toma ya su tamaño final: el encuadre depende de él
        lienzo.hidden = false;
        const pedida = etapa;
        const v = await crear({ lienzo, base: D.base, trazas, todas, puntos: D.puntos, etapa, habla: H, quieto: quieto.matches, conCtrl: !D.completo && !tactil.matches, ve, alPulsar: mostrar, alTocar: () => { if (estado === 'vuelo') pausar(); if (estrecho.matches) plegarTipos(); } });
        visor = v; raiz.classList.add('con-3d'); abrir.hidden = true;
        lamina.inert = true;
        if (red) { v.servicios(red.pueblos, red.servicios); aplicar(); }
        if (etapa !== pedida) v.encuadrar(etapa, true); // cambió de etapa mientras cargaba
        v.posicion(m);
        // Si la ficha se abrió sobre la lámina, el relieve arranca ya en ese punto
        if (abierta) { const p: Punto = abierta; (p.servicio ? v.senalar(p) : v.elemento(p.id))?.classList.add('elegida'); acercar(p); }
        return v;
      } catch (e) { console.warn(e); lienzo.hidden = true; raiz.classList.remove('abriendo'); sin3d(T.falla3d); return null; }
    })();
    return cargando;
  }
  abrir.addEventListener('click', () => { abrir3d(); });

  /* ---------- vuelo ---------- */
  function pintarEstado(e: typeof estado) {
    estado = e; raiz.dataset.estado = e; volarB.hidden = e !== 'quieto'; vuelo.hidden = e === 'quieto';
    pausa.textContent = e === 'vuelo' ? T.pausar : T.seguir;
  }
  async function volar(entrar: boolean) {
    volarB.disabled = true;
    const v = visor ?? (await abrir3d());
    volarB.disabled = false;
    if (!v) return;
    cerrar(false);
    if (m >= t.km * 1000 - 20) m = 0;
    if (quieto.matches) { pintarEstado('pausa'); poner(m); v.mirar(m); pasos.hidden = false; pausa.hidden = true; ritmo.parentElement!.hidden = true; return; }
    pintarEstado('vuelo');
    if (entrar) pausa.focus({ preventScroll: true });
    v.volar(m, () => +ritmo.value, (x) => poner(x), () => pintarEstado('pausa'), entrar);
  }
  function pausar() { visor?.parar(); pintarEstado('pausa'); }
  function salir() { visor?.parar(); pintarEstado('quieto'); visor?.encuadrar(etapa); volarB.focus({ preventScroll: true }); }
  volarB.addEventListener('click', () => volar(true));
  pausa.addEventListener('click', () => (estado === 'vuelo' ? pausar() : volar(false)));
  $('[data-salir]').addEventListener('click', salir);
  // Con «reducir movimiento» no hay vuelo continuo: se avanza a saltos, cuando la persona quiere.
  const pasos = $('.pasos');
  pasos.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-paso]'); if (b) mover(m + +b.dataset.paso! * (etapa ? 1000 : 5000)); });

  /* ---------- capas y etapas ---------- */
  raiz.querySelectorAll<HTMLButtonElement>('[data-aspecto]').forEach((b) => b.addEventListener('click', () => {
    raiz.querySelectorAll('[data-aspecto]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const foto = b.dataset.aspecto === 'foto';
    visor?.aspecto(foto); raiz.classList.toggle('en-foto', foto);
  }));

  /* ---------- qué puntos se ven ---------- */
  const ve = (p: Punto) => p.clase === 'cabo' || (p.clase === 'pueblo' ? !!red && cuantos(p.id) > 0 : p.clase === 'servicio' ? encendidos.has(p.tipo) : !apagados.has(p.clase === 'faro' ? 'faro' : p.tipo));
  /** Lleva los filtros a la lámina y al relieve. */
  function aplicar(salen = false) {
    if (red) {
      const uno = encendidos.size === 1 ? `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#mapa-${[...encendidos][0]}"/></svg>` : '';
      for (const p of red.pueblos) {
        const n = cuantos(p.id);
        let enL = lamina.querySelector<HTMLElement>(`[data-punto="${p.id}"]`);
        if (!enL && verPunto(p, etapa)) {
          const [x, y] = enLamina(D.laminas[etapa], p.coords), a = document.createElement('a');
          a.className = 'marca m-pueblo fuera'; a.href = p.url!; a.dataset.punto = p.id; a.style.cssText = `left:${x}%;top:${y}%`; a.innerHTML = interiorMarca(p);
          lamina.append(a); enL = a;
        }
        for (const el of [enL, visor?.elemento(p.id)]) if (el) { el.dataset.n = String(n); el.querySelector('.cartel')!.innerHTML = `${uno}${n}`; el.setAttribute('aria-label', `${p.nombre}: ${pon(n === 1 ? T.servicio : T.servicios, { n })}`); }
      }
    }
    const todos = new Map([...D.puntos, ...(red?.pueblos ?? [])].map((p) => [p.id, p]));
    lamina.querySelectorAll<HTMLElement>('[data-punto]').forEach((el) => { const si = ve(todos.get(el.dataset.punto!)!); el.classList.toggle('sale', salen && si && el.classList.contains('fuera')); el.classList.toggle('fuera', !si); });
    visor?.filtrar(); rotulos2d();
    if (abierta && !ve(abierta)) cerrar(false);
  }
  const faros = raiz.querySelector<HTMLButtonElement>('[data-capa=faro]');
  faros?.addEventListener('click', () => { const si = apagados.delete('faro'); if (!si) apagados.add('faro'); faros.setAttribute('aria-pressed', String(si)); aplicar(true); });

  const grupos = [...raiz.querySelectorAll<HTMLButtonElement>('[data-grupo]')], panel = (b: HTMLElement) => document.getElementById(b.getAttribute('aria-controls')!)!;
  const esta = (g: string, t: string) => (g === 'servicio' ? encendidos.has(t) : !apagados.has(t));
  /** Refleja en los botones lo que está encendido. */
  function pintarTipos() {
    for (const b of grupos) {
      const g = b.dataset.grupo!, chips = [...panel(b).querySelectorAll<HTMLElement>('[data-tipo]')], si = chips.filter((c) => esta(g, c.dataset.tipo!));
      chips.forEach((c) => c.setAttribute('aria-pressed', String(si.includes(c))));
      b.classList.toggle('encendido', si.length > 0); b.querySelector('.oculto')!.textContent = `, ${pon(T.aLaVista, { n: si.length, total: chips.length })}`;
      panel(b).querySelector('[data-todos]')!.textContent = si.length ? T.quitar : T.poner;
    }
  }
  function desplegar(b: HTMLButtonElement, si: boolean) {
    const p = panel(b);
    if (p.hidden !== si) return;
    b.setAttribute('aria-expanded', String(si));
    if (si) {
      p.hidden = false; p.scrollLeft = 0;
      // Se abre hacia abajo y los tipos van saliendo de uno en uno
      if (!quieto.matches) { p.animate({ opacity: [0, 1], clipPath: ['inset(0 0 100% 0 round 1.4rem)', 'inset(0 0 0 0 round 1.4rem)'] }, { duration: 260, easing: 'cubic-bezier(0.2, 0.8, 0.25, 1)' }); [...p.children].forEach((c, i) => c.animate({ opacity: [0, 1], translate: ['0 -0.5rem', '0 0'] }, { duration: 200, delay: 40 + i * 24, easing: 'ease-out', fill: 'backwards' })); }
    } else if (quieto.matches) p.hidden = true;
    else p.animate({ opacity: [1, 0], translate: ['0 0', '0 -0.4rem'] }, { duration: 130, easing: 'ease-in' }).finished.then(() => { if (b.getAttribute('aria-expanded') === 'false') p.hidden = true; }, () => {});
  }
  const plegarTipos = () => grupos.forEach((b) => desplegar(b, false));
  /** Descarga los servicios la primera vez que hacen falta. */
  async function traer() {
    pedidaRed ??= fetch(`${D.base}/mapa/servicios-${H.idioma}.json`).then(async (r) => {
      if (!r.ok) throw new Error('servicios');
      const { pueblos, servicios } = (await r.json()) as { pueblos: Punto[]; servicios: Servicio[] }, de = new Map(pueblos.map((p) => [p.id, p]));
      return { pueblos, servicios: servicios.map((s): Punto => { const p = de.get(`pueblo-${s.p}`)!; return { id: `s-${s.id}`, nombre: s.n, tipo: s.t, clase: 'servicio', etapa: s.e, etapas: p.etapas, coords: s.x, url: p.url, servicio: s, datos: [...(s.c === s.n ? [] : [s.c]), lejania(s.d, H.distancia, H.idioma), pon(T.kmEtapa, { km: n1(s.km), n: s.e })], texto: s.dir ? `${s.dir}, ${p.nombre}.` : undefined, aviso: s.t === 'agua' ? H.distancia.agua : undefined }; }) };
    });
    try { red ??= await pedidaRed; visor?.servicios(red.pueblos, red.servicios); return true; } catch { pedidaRed = undefined; decir(T.fallaServicios); return false; }
  }
  async function encender(tipos: string[]) {
    tipos.forEach((t) => encendidos.add(t)); pintarTipos();
    await listo;
    if (await traer()) { decir(''); aplicar(true); } else { encendidos.clear(); pintarTipos(); }
  }
  raiz.querySelectorAll<HTMLElement>('.etapas, .tipos').forEach(asoma);
  grupos.forEach((b) => {
    const g = b.dataset.grupo!, p = panel(b);
    b.addEventListener('click', () => {
      const si = b.getAttribute('aria-expanded') !== 'true';
      grupos.forEach((x) => desplegar(x, x === b && si));
      if (si && g === 'servicio' && !encendidos.size) encender(['dormir', 'comer']);
    });
    p.addEventListener('click', (e) => {
      const c = (e.target as HTMLElement).closest<HTMLElement>('button');
      if (!c) return;
      const todos = [...p.querySelectorAll<HTMLElement>('[data-tipo]')].map((x) => x.dataset.tipo!), cuales = c.dataset.tipo ? [c.dataset.tipo] : todos, quitar = c.dataset.tipo ? esta(g, c.dataset.tipo) : todos.some((t) => esta(g, t));
      if (g === 'servicio' && !quitar) { encender(cuales); return; }
      for (const t of cuales) if (g === 'servicio') encendidos.delete(t); else if (quitar) apagados.add(t); else apagados.delete(t);
      pintarTipos(); aplicar(true);
    });
  });
  pintarTipos();
  function elegir(n: number) {
    if (estado !== 'quieto') { visor?.parar(); pintarEstado('quieto'); }
    cerrar(false);
    etapa = n; t = todas[n]; raiz.dataset.etapa = String(n);
    raiz.querySelectorAll<HTMLElement>('[data-elige]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.elige! === n)));
    lamina.innerHTML = laminaHTML(n, t, trazas, D.puntos, D.laminas[n], D.base, T); lamina.classList.toggle('muy-lejos', !n); lamina.classList.toggle('de-lejos', !n); aplicar();
    const te = Math.max(100, Math.ceil((t.max * 1.04) / 50) * 50); raiz.dataset.techo = String(te);
    raiz.querySelectorAll('.grafico path').forEach((p) => p.setAttribute('d', areaPerfil(t)));
    $('.eje').innerHTML = ejePerfil(t, D.puntos, trazas);
    barra.max = String(Math.round(t.km * 1000));
    $('[data-titulo]').textContent = D.nombres[n];
    $('[data-cifras]').textContent = `${n1(t.km)} km · +${n0(t.sube)} m · −${n0(t.baja)} m`;
    volarB.textContent = n ? T.volarEtapa : T.volarTodo;
    const ir = raiz.querySelector<HTMLAnchorElement>('[data-ir]');
    if (ir) { ir.hidden = !n; ir.href = `${D.etapas}${n}/`; }
    poner(0); visor?.encuadrar(n);
  }
  raiz.querySelectorAll<HTMLButtonElement>('[data-elige]').forEach((b) => b.addEventListener('click', async () => { await listo; const n = +b.dataset.elige!; elegir(n); history.replaceState(null, '', n ? `#etapa-${n}` : location.pathname); }));
  if (D.completo) {
    const h = decodeURIComponent(location.hash.slice(1)), e = /^etapa-([1-8])$/.exec(h);
    if (e) listo.then(() => elegir(+e[1]));
    // Desde la página de servicios se llega a un pueblo o a un sitio concreto
    if (/^(pueblo|s)-[\w-]+$/.test(h)) (async () => {
      await listo; if (!(await traer())) return;
      const s = red!.servicios.find((x) => x.id === h), p = s ?? red!.pueblos.find((x) => x.id === h);
      if (!p) return;
      await encender(s ? [s.tipo] : ['dormir', 'comer']);
      mostrar(p, s ? lamina : marcaDe(p));
    })();
  }

  /* ---------- cuándo se abre solo ---------- */
  const con = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!webgl(false)) sin3d(T.sin3d);
  else {
    const solo = webgl(true) && !con?.saveData && (D.completo || !estrecho.matches);
    abrir.hidden = false;
    new IntersectionObserver((es) => { for (const e of es) { if (e.isIntersecting) { if (solo) abrir3d(); } else if (estado === 'vuelo') pausar(); } }, { rootMargin: '160px' }).observe(raiz);
    document.addEventListener('visibilitychange', () => { if (document.hidden && estado === 'vuelo') pausar(); });
  }
}
document.querySelectorAll<HTMLElement>('[data-visor]').forEach(iniciar);
