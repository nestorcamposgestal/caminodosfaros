import {C,seed,R,rayos,mar,roca,corte,p,ola} from './gubia.mjs';import {FAROS} from './faros.mjs';import {trasno} from './trasno.mjs';
/** Los ocho faros en orden de marcha, de Malpica (este) a Fisterra (oeste, donde se pone el sol). */
const ANCHO=[['faro-sisargas',862,474,.40],['faro-punta-nariga',962,500,.52],['faro-roncudo',1062,476,.42],['faro-laxe',1140,508,.5],['faro-vilan',1246,522,.74],['faro-muxia',1352,482,.48],['faro-tourinan',1432,512,.52],['faro-fisterra',1540,512,.68]];
const ALTO=[['faro-sisargas',70,452,.42],['faro-punta-nariga',190,470,.54],['faro-roncudo',330,456,.48],['faro-laxe',440,472,.52],['faro-vilan',318,628,.84],['faro-muxia',446,604,.58],['faro-tourinan',556,634,.62],['faro-fisterra',640,560,.86]];
function toxo(x,y,k){let o='',g='';for(let i=0;i<9;i++)g+=corte(x,y,x+R(-26,26)*k,y-R(24,54)*k,2.6*k);o+=p(g,C.limaO);for(let i=0;i<9;i++){const a=x+R(-24,24)*k,b=y-R(18,54)*k,r=R(3.4,5.6)*k;o+=p(`M${a.toFixed(1)} ${b.toFixed(1)}q${r} ${-r*1.6} ${r*2} 0q${-r} ${r*1.5} ${-r*2} 0Z`,C.toxo)}return o}
export function panorama(modo='ancho'){const m=modo==='alto';seed(m?31:23);const W=m?700:1600,H=m?900:900,hz=m?430:452;const sol=m?[560,hz,104]:[1392,hz,150];
let o=`<path d="M0 0H${W}V${H}H0Z" fill="${C.lima}"/><g class="rayos">${rayos(sol[0],sol[1],sol[2]+14,m?620:860,m?40:58,C.espuma,Math.PI,Math.PI*2)}</g><circle cx="${sol[0]}" cy="${sol[1]}" r="${sol[2]}" fill="${C.toxo}"/>`;
let r='';for(let i=0;i<7;i++){const y=sol[1]-sol[2]*.12-i*sol[2]*.125,w=Math.sqrt(sol[2]**2-(sol[1]-y)**2)*.86;r+=corte(sol[0]-w,y,sol[0]+w,y,3.4-i*.35)}o+=p(r,C.percebe);
o+=mar(0,W,hz,H,C.mar,C.espuma,15);let ref='';for(let i=0;i<13;i++){const w=sol[2]*(1-.05*i)*R(.5,1);ref+=corte(sol[0]-w,hz+10+i*14,sol[0]+w*R(.6,1),hz+10+i*14,3)}o+=p(ref,C.toxo);
const orden=[...(m?ALTO:ANCHO)].sort((a,b)=>a[2]-b[2]);
for(const [id,x,y,k] of orden){const F=FAROS[id];const q=F.pinta();o+=`<g class="faro" data-faro="${id}" transform="translate(${x} ${y}) scale(${k}) translate(-200 -300)">${q.roca}${q.obra}</g>`;o+=mar(x-190*k,x+190*k,y+58*k,y+58*k+30,C.mar,C.espuma,11)}
o+=ola(m?420:1010,m?716:668,m?1.1:1.25,C.espuma,C.mar)+ola(m?590:1240,m?742:690,m?1.3:1.5,C.espuma,C.mar)+(m?'':ola(1490,720,1.7,C.espuma,C.mar));
// cantil en primer plano: el sendero va por arriba
const s=m?[[0,900],[0,742],[60,726],[150,738],[262,730],[356,752],[430,790],[520,812],[600,846],[700,862],[700,900]]:[[0,900],[0,742],[110,716],[240,728],[380,700],[500,672],[600,650],[700,642],[790,652],[850,700],[930,738],[1040,784],[1200,806],[1400,842],[1600,852],[1600,900]];
o+=roca(s,C.tinta,C.lima,m?70:120);const T=m?[112,738,.98]:[700,650,.98];
o+=`<g class="trasno" transform="translate(${T[0]} ${T[1]}) scale(${T[2]}) translate(-100 -286)"><g class="rayos">${rayos(182,180,26,92,18,C.toxo)}</g>${trasno()}</g>`;
for(const [x,y,k] of m?[[30,746,1],[250,738,1.1],[350,758,1.2],[480,806,1]]:[[60,730,1.2],[190,728,1],[330,714,1.2],[560,662,1],[826,682,1.1],[960,756,1.2],[1130,800,1]])o+=toxo(x,y,k);
let f='';for(const [x,y] of m?[[76,752],[108,764]]:[[430,724],[468,732],[506,708],[546,714]])f+=`M${x} ${y}q9 -6 17 0q3 6 -4 7q-12 1 -13 -7Z`;o+=p(f,C.lima);
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="${m?'xMidYMax':'xMidYMax'} slice" class="panorama panorama-${modo}">${o}</svg>`}
