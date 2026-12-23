// Comportamiento del mapa en la página: perfil, ficha, etapas y carga diferida del 3D.
import { altura, areaPerfil, bajoElDedo, ejePerfil, enTraza, esc, laminaHTML, mercator, n0, n1, rotular, TIPO, unir, type Lamina, type Punto, type Traza } from './geo';
import type { Visor3D } from './visor3d';

interface Datos { base: string; laminas: Record<string, Lamina>; puntos: Punto[]; nombres: string[]; completo: boolean }
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const estrecho = matchMedia('(max-width: 48rem)');
let pedido: Promise<Traza[]> | undefined;

function iniciar(raiz: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const D = JSON.parse($('[data-mapa]').textContent!) as Datos;
  const lamina = $('.lamina'), lienzo = $('.lienzo'), aviso = $('.aviso'), ficha = $('.ficha'), barra = $<HTMLInputElement>('.barra'), abrir = $<HTMLButtonElement>('[data-abrir]');
  const volarB = $<HTMLButtonElement>('[data-volar]'), vuelo = $('.en-vuelo'), pausa = $<HTMLButtonElement>('[data-pausa]'), ritmo = $<HTMLSelectElement>('[data-ritmo]');
  let etapa = +raiz.dataset.etapa!, trazas: Traza[] = [], todas: Traza[] = [], t: Traza, m = 0, visor: Visor3D | null = null, cargando: Promise<Visor3D | null> | null = null;
  let estado: 'quieto' | 'vuelo' | 'pausa' = 'quieto', foco: HTMLElement | null = null;

  const listo = (async () => {
    pedido ??= fetch(`${D.base}/mapa/trazas.json`).then((r) => { if (!r.ok) throw new Error('trazas'); return r.json(); });
    trazas = await pedido;
    todas = [unir(trazas), ...trazas];
    t = todas[etapa];
    barra.disabled = false;
  })();
  listo.catch(() => { decir('No se han podido cargar los datos del recorrido. Revisa la conexión y vuelve a cargar la página.'); });

  // Nombres de la lámina 2D
  const rotulos2d = () => {
    if (visor) return;
    const c = $('.escena').getBoundingClientRect();
    rotular([...lamina.querySelectorAll<HTMLElement>('.marca')].map((el) => { const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top }; }), c.width);
  };
  raiz.classList.add('viva');
  document.fonts.ready.then(rotulos2d);
  new ResizeObserver(rotulos2d).observe($('.escena'));

  const decir = (s: string) => { aviso.textContent = s; aviso.hidden = !s; };

  /* ---------- posición en el perfil y en el mapa ---------- */
  function poner(metros: number, desdeBarra = false) {
    m = Math.max(0, Math.min(t.km * 1000, metros));
    const x = m / 10 / t.km, texto = `Kilómetro ${n1(m / 1000)}, a ${n0(altura(t, m))} metros de altitud`;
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
  function cerrar(devolver = true) { if (ficha.hidden) return; ficha.hidden = true; raiz.querySelectorAll('.elegida').forEach((x) => x.classList.remove('elegida')); if (devolver) foco?.focus({ preventScroll: true }); foco = null; }
  function mostrar(p: Punto, el: HTMLElement) {
    if (estado === 'vuelo') pausar();
    cerrar(false);
    foco = el; el.classList.add('elegida'); el.dispatchEvent(new Event('elegida'));
    const f = p.fotos ?? [], aqui = p.url === location.pathname;
    ficha.innerHTML = `${f.length ? `<figure><img width="760" height="507" alt="" decoding="async"><figcaption></figcaption>${f.length > 1 ? '<div class="pase"><button type="button" data-foto="-1" aria-label="Foto anterior">‹</button><span role="status"></span><button type="button" data-foto="1" aria-label="Foto siguiente">›</button></div>' : ''}</figure>` : ''}
<button type="button" class="cerrar" aria-label="Cerrar la ficha">✕</button>
<div class="cuerpo-f"><h2 tabindex="-1">${esc(p.nombre)}</h2>
<ul>${[TIPO[p.tipo] ?? 'Lugar', ...(p.datos ?? [])].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${p.texto ? `<p>${esc(p.texto)}</p>` : ''}${p.aviso ? `<p class="ojo">${esc(p.aviso)}</p>` : ''}
${p.url && !aqui ? `<a class="boton" href="${esc(p.url)}">${p.clase === 'historia' ? 'Leer la historia' : p.clase === 'faro' ? 'Ver el faro' : p.clase === 'cabo' ? `Ver la etapa ${p.etapa}` : 'Ver el lugar'}</a>` : ''}</div>`;
    if (f.length) {
      const fig = ficha.querySelector('figure')!, img = fig.querySelector('img')!, pie = fig.querySelector('figcaption')!, cuenta = fig.querySelector('.pase span');
      let i = 0;
      const pinta = () => {
        const x = f[i];
        img.src = x.src; img.alt = x.alt;
        if (!quieto.matches) img.decode().then(() => img.animate({ opacity: [0, 1] }, { duration: 260, easing: 'ease-out' }), () => {});
        pie.innerHTML = `${x.nota ? `${esc(x.nota)}. ` : ''}<a href="${esc(x.origen)}" rel="noopener">Foto: ${esc(x.autor)}</a>, ${x.licenciaUrl ? `<a href="${esc(x.licenciaUrl)}" rel="noopener license">${esc(x.licencia)}</a>` : esc(x.licencia)}`;
        if (cuenta) cuenta.textContent = `${i + 1} de ${f.length}`;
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
    if (estado === 'quieto') { const { offsetWidth: w, offsetHeight: h } = ficha; visor?.acercar(p, w > lienzo.clientWidth * 0.6 ? [0, -h / 2] : [w / 2, 0]); }
  }
  // Las marcas de la lámina son enlaces: con JavaScript abren la ficha en vez de irse de la página
  lamina.addEventListener('click', (e) => {
    const tocada = (e.target as HTMLElement).closest<HTMLElement>('[data-punto]');
    if (!tocada) return;
    const a = bajoElDedo(e, tocada, lamina.querySelectorAll<HTMLElement>('[data-punto]')), p = D.puntos.find((x) => x.id === a.dataset.punto);
    if (!p || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); mostrar(p, a);
  });
  raiz.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!ficha.hidden) cerrar(); else if (estado !== 'quieto') salir(); } });

  /* ---------- ocultar y mostrar el desnivel ---------- */
  const pliega = $<HTMLButtonElement>('[data-desnivel]');
  function plegar(si: boolean) {
    raiz.classList.toggle('sin-desnivel', si);
    pliega.setAttribute('aria-expanded', String(!si));
    pliega.querySelector('span')!.textContent = si ? 'Mostrar desnivel' : 'Ocultar desnivel';
  }
  // Se recuerda de una etapa a otra
  try { if (localStorage.getItem('desnivel') === 'no') plegar(true); } catch { /* sin almacenamiento, sale siempre */ }
  pliega.addEventListener('click', () => { const si = !raiz.classList.contains('sin-desnivel'); plegar(si); raiz.classList.toggle('desplegado', !si); try { localStorage.setItem('desnivel', si ? 'no' : 'si'); } catch { /* nada que guardar */ } });

  /* ---------- 3D, solo cuando hace falta ---------- */
  const webgl = (exigente: boolean) => { try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: exigente }); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } };
  function sin3d(texto: string) { abrir.hidden = true; raiz.classList.add('sin-3d'); decir(texto); }
  function abrir3d() {
    cargando ??= (async () => {
      abrir.disabled = true; abrir.textContent = 'Preparando el relieve…';
      try {
        await listo;
        const { crear } = await import('./visor3d');
        raiz.classList.add('abriendo'); // el recuadro toma ya su tamaño final: el encuadre depende de él
        lienzo.hidden = false;
        const pedida = etapa;
        const v = await crear({ lienzo, base: D.base, trazas, todas, puntos: D.puntos, etapa, quieto: quieto.matches, dosDedos: !D.completo || estrecho.matches, alPulsar: mostrar, alTocar: () => { if (estado === 'vuelo') pausar(); } });
        visor = v; raiz.classList.add('con-3d'); abrir.hidden = true;
        lamina.inert = true;
        
        if (etapa !== pedida) v.encuadrar(etapa, true); // cambió de etapa mientras cargaba
        v.posicion(m);
        return v;
      } catch (e) { console.warn(e); lienzo.hidden = true; raiz.classList.remove('abriendo'); sin3d('El mapa 3D no ha podido abrirse. Aquí tienes el mapa y el perfil de siempre.'); return null; }
    })();
    return cargando;
  }
  abrir.addEventListener('click', () => { abrir3d(); });

  /* ---------- vuelo ---------- */
  function pintarEstado(e: typeof estado) {
    estado = e; raiz.dataset.estado = e; volarB.hidden = e !== 'quieto'; vuelo.hidden = e === 'quieto';
    pausa.textContent = e === 'vuelo' ? 'Pausar' : 'Seguir';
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
  raiz.querySelectorAll<HTMLButtonElement>('[data-capa]').forEach((b) => b.addEventListener('click', () => {
    const si = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(si)); raiz.classList.toggle(`sin-${b.dataset.capa}`, !si);
    visor?.capa(b.dataset.capa as 'faro' | 'lugar', si);
  }));
  function elegir(n: number) {
    if (estado !== 'quieto') { visor?.parar(); pintarEstado('quieto'); }
    cerrar(false);
    etapa = n; t = todas[n]; raiz.dataset.etapa = String(n);
    raiz.querySelectorAll<HTMLElement>('[data-elige]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.elige! === n)));
    lamina.innerHTML = laminaHTML(n, t, trazas, D.puntos, D.laminas[n], D.base); lamina.classList.toggle('muy-lejos', !n); lamina.classList.toggle('de-lejos', !n); rotulos2d();
    const te = Math.max(100, Math.ceil((t.max * 1.04) / 50) * 50); raiz.dataset.techo = String(te);
    raiz.querySelectorAll('.grafico path').forEach((p) => p.setAttribute('d', areaPerfil(t)));
    $('.eje').innerHTML = ejePerfil(t, D.puntos, trazas);
    barra.max = String(Math.round(t.km * 1000));
    $('[data-titulo]').textContent = D.nombres[n];
    $('[data-cifras]').textContent = `${n1(t.km)} km · +${n0(t.sube)} m · −${n0(t.baja)} m`;
    volarB.textContent = n ? 'Sobrevolar la etapa' : 'Sobrevolar el Camiño';
    const ir = raiz.querySelector<HTMLAnchorElement>('[data-ir]');
    if (ir) { ir.hidden = !n; ir.href = `${D.base}/etapas/${n}/`; }
    poner(0); visor?.encuadrar(n);
  }
  raiz.querySelectorAll<HTMLButtonElement>('[data-elige]').forEach((b) => b.addEventListener('click', async () => { await listo; const n = +b.dataset.elige!; elegir(n); history.replaceState(null, '', n ? `#etapa-${n}` : location.pathname); }));
  if (D.completo) { const h = /^#etapa-([1-8])$/.exec(location.hash); if (h) listo.then(() => elegir(+h[1])); }

  /* ---------- cuándo se abre solo ---------- */
  const con = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!webgl(false)) sin3d('Este navegador no puede mostrar el relieve en 3D. El mapa y el perfil funcionan igual.');
  else {
    const solo = webgl(true) && !con?.saveData && (D.completo || !estrecho.matches);
    abrir.hidden = false;
    new IntersectionObserver((es) => { for (const e of es) { if (e.isIntersecting) { if (solo) abrir3d(); } else if (estado === 'vuelo') pausar(); } }, { rootMargin: '160px' }).observe(raiz);
    document.addEventListener('visibilitychange', () => { if (document.hidden && estado === 'vuelo') pausar(); });
  }
}
document.querySelectorAll<HTMLElement>('[data-visor]').forEach(iniciar);
