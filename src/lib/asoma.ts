/** Tira de botones que se desliza con el dedo: mientras quede algo a la derecha, su borde se difumina y se nota que hay más. */
export function asoma(tira: HTMLElement) {
  const mira = () => tira.classList.toggle('sigue', tira.scrollWidth - tira.clientWidth - tira.scrollLeft > 8);
  tira.addEventListener('scroll', mira, { passive: true });
  // También al desplegarse, al girar el móvil y cuando llega la letra
  const mide = new ResizeObserver(mira); mide.observe(tira); mide.observe(tira.lastElementChild!);
}
