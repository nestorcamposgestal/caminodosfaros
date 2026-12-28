/** Tira de botones que se desliza con el dedo: por donde quede algo sin ver, el borde se difumina y se nota que hay más. */
export function asoma(tira: HTMLElement) {
  const mira = () => { const x = tira.scrollLeft; tira.classList.toggle('viene', x > 8); tira.classList.toggle('sigue', tira.scrollWidth - tira.clientWidth - x > 8); };
  tira.addEventListener('scroll', mira, { passive: true });
  // También al desplegarse, al girar el móvil y cuando llega la letra
  const mide = new ResizeObserver(mira); mide.observe(tira); mide.observe(tira.lastElementChild!);
}
