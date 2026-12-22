import {C} from './gubia.mjs';
/** Emblema: un petroglifo en espiral que acaba siendo la luz de un faro. viewBox 0 0 100 100 */
export function emblema(tinta=C.tinta,luz=C.toxo){let d='';const N=62;for(let i=0;i<=N;i++){const a=-Math.PI/2+.35+i/26*Math.PI*2,q=3+33*(i/N);d+=(i?'L':'M')+(48+Math.cos(a)*q).toFixed(1)+' '+(54+Math.sin(a)*q).toFixed(1)}
return `<path d="${d}" fill="none" stroke="${tinta}" stroke-width="7.6" stroke-linecap="round" stroke-linejoin="round"/><g class="luz"><path d="M75 29L97 8Q91 22 80 33ZM68 21L76 -2Q79 12 74 23ZM82 38L104 33Q94 41 84 43Z" fill="${luz}"/></g>`}
