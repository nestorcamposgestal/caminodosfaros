import {C,seed,R,rayos,mar,roca,corte,p,ola} from './gubia.mjs';import {islote} from './faros.mjs';import {trasno} from './trasno.mjs';
/** Los ocho faros en orden de marcha, de Malpica (este) a Fisterra (oeste, donde se pone el sol). */
// Fila del fondo, sobre el horizonte, y fila delantera con los de más porte.
const ANCHO=[['faro-sisargas',884,466,.36],['faro-roncudo',1048,476,.42],['faro-laxe',1108,480,.40],['faro-muxia',1330,476,.44],['faro-tourinan',1404,484,.34],['faro-punta-nariga',966,530,.54],['faro-vilan',1206,554,.70],['faro-fisterra',1534,556,.64]];
const ALTO=[['faro-sisargas',84,446,.42],['faro-roncudo',274,452,.44],['faro-laxe',330,458,.44],['faro-muxia',618,458,.46],['faro-tourinan',500,466,.4],['faro-punta-nariga',184,520,.6],['faro-vilan',404,600,.86],['faro-fisterra',628,622,.78]];
function toxo(x,y,k){let o='',g='';for(let i=0;i<9;i++)g+=corte(x,y,x+R(-26,26)*k,y-R(24,54)*k,2.6*k);o+=p(g,C.limaO);for(let i=0;i<9;i++){const a=x+R(-24,24)*k,b=y-R(18,54)*k,r=R(3.4,5.6)*k;o+=p(`M${a.toFixed(1)} ${b.toFixed(1)}q${r} ${-r*1.6} ${r*2} 0q${-r} ${r*1.5} ${-r*2} 0Z`,C.toxo)}return o}
export function panorama(modo='ancho'){const m=modo==='alto';seed(m?31:23);const W=m?700:1600,H=m?900:900,hz=m?430:452;const sol=m?[560,hz,104]:[1392,hz,150];
let o=`<path d="M0 0H${W}V${H}H0Z" fill="${C.lima}"/><g class="rayos">${rayos(sol[0],sol[1],sol[2]+14,m?620:860,m?40:58,C.espuma,Math.PI,Math.PI*2)}</g><circle cx="${sol[0]}" cy="${sol[1]}" r="${sol[2]}" fill="${C.toxo}"/>`;
let r='';for(let i=0;i<7;i++){const y=sol[1]-sol[2]*.12-i*sol[2]*.125,w=Math.sqrt(sol[2]**2-(sol[1]-y)**2)*.86;r+=corte(sol[0]-w,y,sol[0]+w,y,3.4-i*.35)}o+=p(r,C.percebe);
o+=mar(0,W,hz,H,C.mar,C.espuma,15);let ref='';for(let i=0;i<13;i++){const w=sol[2]*(1-.05*i)*R(.5,1);ref+=corte(sol[0]-w,hz+10+i*14,sol[0]+w*R(.6,1),hz+10+i*14,3)}o+=p(ref,C.toxo);
for(const [id,x,y,k] of (m?ALTO:ANCHO))o+=islote(id,{x,y,k});
o+=ola(m?420:1010,m?716:668,m?1.1:1.25,C.espuma,C.mar)+ola(m?590:1240,m?742:690,m?1.3:1.5,C.espuma,C.mar)+(m?'':ola(1490,720,1.7,C.espuma,C.mar));
// cantil en primer plano: el sendero va por arriba
const s=m?[[0,900],[0,742],[60,726],[150,738],[262,730],[356,752],[430,790],[520,812],[600,846],[700,862],[700,900]]:[[0,900],[0,742],[110,716],[240,728],[380,700],[500,672],[600,650],[700,642],[790,652],[850,700],[930,738],[1040,784],[1200,806],[1400,842],[1600,852],[1600,900]];
o+=roca(s,C.tinta,C.lima,m?70:120);const T=m?[112,738,.98]:[748,648,.96];
o+=`<g class="trasno" transform="translate(${T[0]} ${T[1]}) scale(${T[2]}) translate(-100 -286)"><g class="rayos">${rayos(182,180,26,92,18,C.toxo)}</g>${trasno()}</g>`;
for(const [x,y,k] of m?[[30,746,1],[250,738,1.1],[350,758,1.2],[480,806,1]]:[[60,730,1.2],[190,728,1],[330,714,1.2],[560,662,1],[826,682,1.1],[960,756,1.2],[1130,800,1]])o+=toxo(x,y,k);
let f='';for(const [x,y] of m?[[76,752],[108,764]]:[[430,724],[468,732],[506,708],[546,714]])f+=`M${x} ${y}q9 -6 17 0q3 6 -4 7q-12 1 -13 -7Z`;o+=p(f,C.lima);
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="${m?'xMidYMax':'xMidYMax'} slice" class="panorama panorama-${modo}">${o}</svg>`}
