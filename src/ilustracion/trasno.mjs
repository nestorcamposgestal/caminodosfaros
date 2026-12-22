import {C,p,corte,seed} from './gubia.mjs';
/** Trasno propio de la web: traje de aguas, botas mojadas y farol. No es Traski. 200x300, pies en y=290. */
export function trasno({luz=true}={}){seed(77);let o='';
 // pierna de atrás y de delante, andando
 o+=p('M84 214L66 262L58 266L52 284H84L88 268L106 222Z',C.tinta)+p('M50 268L44 288Q46 292 86 291L88 272Z',C.percebe);
 o+=p('M104 216L122 252L120 270L146 272L142 240L132 212Z',C.tinta)+p('M118 262L116 286Q120 292 162 290Q164 276 146 272L144 260Z',C.percebe)+p(corte(124,268,140,272,2)+corte(56,274,82,278,2),C.espuma);
 // chaquetón
 o+=p('M66 124C48 158 42 196 44 224C70 236 124 236 146 222C150 190 142 152 126 122Z',C.toxo)+p('M104 122C122 150 128 192 124 230C136 228 144 225 146 222C150 190 142 152 126 122Z',C.tinta,' opacity=".9"');
 let g='';for(let i=0;i<9;i++)g+=corte(114+i*1.6,140+i*9,132+i*1.2,138+i*9.4,1.9);o+=p(g,C.toxo);
 o+=p(corte(58,168,52,214,2.4)+corte(70,140,62,176,2)+corte(74,196,72,226,2),C.tinta);
 o+=p('M88 146a5 5 0 1 0 .1 0ZM87 172a5 5 0 1 0 .1 0ZM84 198a5 5 0 1 0 .1 0Z',C.tinta)+p('M56 188h20l-2 18h-20Z',C.limaO)+p(corte(55,190,77,190,1.6),C.tinta);
 // capucha con punta que se riza
 o+=p('M52 124C40 86 58 46 96 38C120 33 126 18 116 6C142 10 150 38 134 58C150 82 150 108 138 130C114 142 74 140 52 124Z',C.toxo);
 o+=p('M116 6C142 10 150 38 134 58C150 82 150 108 138 130C134 132 130 133.5 126 134.6C138 104 132 78 118 60C134 46 134 22 116 6Z',C.tinta,' opacity=".9"');
 let q='';for(let i=0;i<8;i++)q+=corte(128+i*.9,66+i*8,141+i*.5,68+i*7.6,1.8);o+=p(q,C.toxo);
 // cara: sombra, ojos y sonrisa
 o+=p('M66 108C62 78 80 62 100 62C120 62 130 82 126 108C120 126 76 128 66 108Z',C.tinta);
 o+=p('M78 88q9 -10 17 0q-8 10 -17 0ZM103 87q8 -10 16 0q-7 10 -16 0Z',luz?C.lima:C.espuma)+p('M87 88m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM111 87m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z',C.tinta);
 o+=p('M82 104Q100 118 118 101Q104 126 82 104Z',C.espuma);
 // orejas
 o+=p('M54 100L22 82Q30 108 58 116Z',C.limaO)+p('M136 98L168 78Q162 106 134 114Z',C.lima)+p(corte(32,90,54,106,2),C.tinta);
 // brazo y farol
 o+=p('M116 146C140 150 160 148 176 136L184 148C164 168 136 172 112 166Z',C.toxo)+p(corte(122,160,178,146,3),C.tinta)+p('M174 134a9 9 0 1 1 10 14Z',C.limaO);
 o+=`<path d="M182 140V160" stroke="${C.tinta}" stroke-width="4"/>`;
 o+=p('M166 164H198L192 156H172Z',C.tinta)+p('M168 164H196V196H168Z',C.tinta)+`<g class="luz">${p('M172 167H192V193H172Z',C.toxo)}</g>`+p('M181 167h2.4v26h-2.4Z',C.tinta)+p('M164 196H200V203H164Z',C.tinta);
 // brazo de atrás
 o+=p('M64 142C46 156 36 176 34 196L48 200C54 184 62 176 72 168Z',C.toxo)+p('M33 194a8 8 0 1 0 15 6Z',C.limaO)+p(corte(60,154,42,190,2.4),C.tinta);
 return o}
