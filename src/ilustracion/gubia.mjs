// Generador de la ilustración de marca: grabado de gubia en tintas planas.
export const C={lima:'#B4CB32',limaO:'#8DA31C',tinta:'#0F2B2C',mar:'#0A7C93',marO:'#07495A',toxo:'#FFC61A',percebe:'#D8432B',espuma:'#FFFFFF',granito:'#E9EDE2',piedra:'#B9BFAE'};
let s=7;export const seed=n=>{s=n};export const R=(a=0,b=1)=>{s=(s*16807)%2147483647;return a+(b-a)*(s/2147483647)};
const f=n=>+n.toFixed(1);
/** Corte de gubia: trazo que entra y sale fino. */
export function corte(x1,y1,x2,y2,w){const mx=(x1+x2)/2,my=(y1+y2)/2,l=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/l*w,ny=(x2-x1)/l*w;return `M${f(x1)} ${f(y1)}Q${f(mx+nx)} ${f(my+ny)} ${f(x2)} ${f(y2)}Q${f(mx-nx*.35)} ${f(my-ny*.35)} ${f(x1)} ${f(y1)}Z`}
export const p=(d,fill,extra='')=>`<path d="${d}" fill="${fill}"${extra}/>`;
/** Rayos de luz tallados alrededor de la linterna. */
export function rayos(cx,cy,r1,r2,n,fill,a0=0,a1=Math.PI*2){let d='';for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n+R(-.02,.02),j=R(.82,1.05),k=R(.9,1.25);d+=corte(cx+Math.cos(a)*r1*k,cy+Math.sin(a)*r1*k,cx+Math.cos(a)*r2*j,cy+Math.sin(a)*r2*j,R(3.2,5.4)*(r2/200))}return p(d,fill)}
/** Mar en bandas con cortes curvos. */
export function mar(x0,x1,y0,y1,base,luz,paso=13){let o=p(`M${x0} ${y0}H${x1}V${y1}H${x0}Z`,base),d='';for(let y=y0+7,i=0;y<y1;y+=paso+i*.6,i++){let x=x0-R(0,40);while(x<x1){const l=R(24,58)+i*3;const h=R(3,6)+i*.5;d+=`M${f(x)} ${f(y)}q${f(l/2)} ${f(-h*2)} ${f(l)} 0q${f(-l/2)} ${f(-h*.7)} ${f(-l)} 0Z`;x+=l+R(8,26)}}return o+p(d,luz)}
/** Peñasco facetado con luces talladas. */
export function roca(pts,base,luz,n=16){const d='M'+pts.map(q=>q.join(' ')).join('L')+'Z';const id='r'+Math.floor(R(1e5,9e5));const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);let g='';for(let i=0;i<n*3;i++){const x=R(x0,x1),y=y0+(y1-y0)*Math.pow(R(),1.25),l=R(10,30),v=x<(x0+x1)/2?-1:1;g+=corte(x,y,x+v*l*R(.25,.7),y+l,R(1.6,3.6))}return `<clipPath id="${id}"><path d="${d}"/></clipPath>${p(d,base)}<g clip-path="url(#${id})">${p(g,luz)}</g>`}
/** Torre: tronco, sillares o sombra, balcón, linterna y cúpula. */
export function torre({x,y,h,b,t,color=C.espuma,piedra=false,aristas=false,balcon=1.35,linterna=1,remate='cupula',franja,luz=true}){let o='';const yt=y-h;o+=p(`M${x-b/2} ${y}L${x-t/2} ${yt}H${x+t/2}L${x+b/2} ${y}Z`,color);
 const an=yy=>t+(b-t)*(yy-yt)/h;
 o+=p(`M${x+b*.16} ${y}L${x+t*.16} ${yt}H${x+t/2}L${x+b/2} ${y}Z`,C.tinta,' opacity=".92"');
 let d='';for(let yy=yt+8;yy<y-4;yy+=piedra?9:15){const w=an(yy);if(piedra){let xx=x-w/2+R(1,6);while(xx<x+w*.12){const l=R(5,11);d+=corte(xx,yy,xx+l,yy,1.7);xx+=l+R(3,6)}}}
 if(d)o+=p(d,C.tinta);let e='';for(let yy=yt+6;yy<y-6;yy+=7){const w=an(yy);e+=corte(x+w*.19,yy,x+w*(.24+R(.04,.16)),yy,1.5)}o+=p(e,color);
 if(aristas)o+=p(corte(x-b*.17,y,x-t*.17,yt,2.2),C.tinta);
 if(franja)o+=p(`M${x-an(yt+h*.45)/2} ${yt+h*.45}H${x+an(yt+h*.45)/2}V${yt+h*.6}H${x-an(yt+h*.6)/2}Z`,franja);
 const bw=t*balcon,lw=t*.62*linterna,lh=t*.7*linterna;
 o+=p(`M${x-bw/2} ${yt+2}h${bw}l-3 -7h${-(bw-6)}Z`,C.tinta);
 o+=p(`M${f(x-lw/2)} ${yt-5}h${f(lw)}v${f(-lh)}h${f(-lw)}Z`,C.tinta)+`<g class="luz">${p(`M${f(x-lw/2+3)} ${yt-7}h${f(lw-6)}v${f(-lh+4)}h${f(-lw+6)}Z`,luz?C.toxo:C.piedra)}</g>`+p(`M${f(x-.9)} ${yt-6}h1.8v${f(-lh+3)}h-1.8Z`,C.tinta);
 const yc=yt-5-lh;o+=remate==='cono'?p(`M${f(x-lw/2-3)} ${f(yc)}L${x} ${f(yc-lw*.7)}L${f(x+lw/2+3)} ${f(yc)}Z`,C.tinta):p(`M${f(x-lw/2-3)} ${f(yc)}q0 ${f(-lw*.62)} ${f(lw/2+3)} ${f(-lw*.62)}t${f(lw/2+3)} ${f(lw*.62)}Z`,C.tinta);
 o+=p(`M${f(x-1.2)} ${f(yc-lw*.5)}v${f(-lw*.5)}h2.4v${f(lw*.5)}Z`,C.tinta);return {svg:o,foco:[x,yt-5-lh/2]}}
export function casa(x,y,w,h,{pared=C.espuma,tejado=C.percebe,n=3,puerta=true,planta=1}={}){let o=p(`M${x} ${y}v${-h}h${w}v${h}Z`,pared)+p(`M${x-5} ${y-h+1}h${w+10}l-9 -13h${-(w-8)}Z`,tejado);const u=w/n,hh=h/planta;for(let q=0;q<planta;q++)for(let i=0;i<n;i++){const cx=x+u*(i+.5);const pt=puerta&&q===planta-1&&i===(n>>1);o+=pt?p(`M${f(cx-4)} ${y}v${f(-hh*.62)}h8v${f(hh*.62)}Z`,C.tinta):p(`M${f(cx-3)} ${f(y-h+hh*q+hh*.3)}h6v${f(hh*.36)}h-6Z`,C.tinta)}
 let d='';for(let i=0;i<w/9;i++)d+=corte(x+R(0,w-8),y-h-R(3,9),x+R(4,w),y-h-R(2,9),1.2);return o}
export function espiral(cx,cy,r,v,w,color,a0=0){let d='';const N=v*28;for(let i=0;i<=N;i++){const a=a0+i/28*Math.PI*2,q=r*(i/N);d+=(i?'L':'M')+f(cx+Math.cos(a)*q)+' '+f(cy+Math.sin(a)*q)}return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`}
export const ola=(x,y,k,color,luz)=>`<g transform="translate(${x} ${y}) scale(${k})">${p('M-70 20C-60 -26 -18 -44 14 -34C36 -27 42 -6 28 4C32 -10 18 -18 6 -12C-8 -5 -4 16 16 20Z',color)}${p(corte(-56,14,-14,-22,5)+corte(-42,16,-14,-10,4)+corte(-28,17,-12,3,3),luz)}</g>`;
