import datos from '../data/servicios.json';
import type { Servicio } from '../mapa/servicio';
export * from '../mapa/servicio';
/** Lo que genera scripts/servicios.py. */
export const servicios = datos.servicios as unknown as Servicio[];
export const FECHA = new Date(datos.fecha).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
/** Sitios que la web oficial recoge y las bases abiertas no: solo nombre y enlace. */
export const soloOficial = datos.solo as { n: string; t: string; p: string; of: string }[];
export const OFICIAL = 'https://www.caminodosfaros.com';
export interface Pueblo { id: string; nombre: string; foto: string; etapas: number[]; papel: string; nota: string; /** parada de taxis */ taxi?: string }
/** En el orden en que se pasa por ellos. */
export const pueblos: Pueblo[] = [
  { id: 'malpica', nombre: 'Malpica', foto: 'malpica-3', etapas: [1], papel: 'Salida del Camiño', nota: 'Puerto con de todo. Compra aquí la comida del día: hasta Corme, en la etapa 2, no tenemos localizada otra tienda.' },
  { id: 'barizo', nombre: 'Seiruga y Barizo', foto: 'praia-de-barizo', etapas: [1], papel: 'Etapa 1, desde el km 11', nota: 'Tres sitios donde comer y cuatro donde dormir antes del último tramo hasta Niñóns.' },
  { id: 'ninons', nombre: 'Niñóns', foto: 'praia-de-ninons', etapas: [1, 2], papel: 'Final de la etapa 1', nota: 'Una playa sin pueblo al lado. Muchos duermen en Malpica, Barizo o Corme y se mueven en taxi.' },
  { id: 'corme', nombre: 'Corme', foto: 'corme', etapas: [2], papel: 'Etapa 2, km 16', nota: 'Supermercados, farmacia, centro de salud y muchos bares, todo junto al puerto.' },
  { id: 'balares', nombre: 'Praia de Balarés', foto: 'praia-de-balares', etapas: [2], papel: 'Etapa 2, km 21', nota: 'Una playa con hotel y dos restaurantes, a cinco kilómetros de Ponteceso.' },
  { id: 'ponteceso', nombre: 'Ponteceso', foto: 'senda-do-anllons-4', etapas: [2, 3], papel: 'Final de la etapa 2', nota: 'Farmacias, supermercados y centro de salud con urgencias. Camas hay pocas: mira también Neaño y Balarés.' },
  { id: 'neano', nombre: 'Neaño y Cesullas', foto: 'senda-do-anllons', etapas: [3], papel: 'Etapa 3, km 3 a 5', nota: 'Al otro lado del Anllóns: panaderías, supermercados y un par de hoteles.' },
  { id: 'canduas', nombre: 'As Grelas y Canduas', foto: 'canduas-2', etapas: [3], papel: 'Etapa 3, desde el km 6', nota: 'Súper y dos restaurantes antes de subir a Borneiro. Después, solo una panadería en el kilómetro 16,5 hasta llegar a Laxe.' },
  { id: 'laxe', nombre: 'Laxe', foto: 'laxe', etapas: [3, 4], papel: 'Final de la etapa 3', nota: 'Villa con de todo y bastantes camas. Buena base para las etapas 3 y 4.', taxi: '643971303' },
  { id: 'traba', nombre: 'Valle de Traba', foto: 'praia-de-traba', etapas: [4], papel: 'Etapa 4, desde el km 8', nota: 'Tres bares y una panadería repartidos por las aldeas, y varias fuentes.' },
  { id: 'camelle', nombre: 'Camelle', foto: 'camelle', etapas: [4], papel: 'Etapa 4, km 15', nota: 'Farmacia, centro de salud, supermercado y bares. Si duermes en Arou, haz la compra aquí.' },
  { id: 'arou', nombre: 'Arou', foto: 'arou', etapas: [4, 5], papel: 'Final de la etapa 4', nota: 'Pisos turísticos y dos bares. Sal con comida y agua: lo siguiente es la cafetería del faro Vilán, a casi dieciséis kilómetros.' },
  { id: 'vilan', nombre: 'Cabo Vilán', foto: 'faro-vilan', etapas: [5], papel: 'Etapa 5, km 16', nota: 'Una cafetería en el faro. Mira el horario antes de contar con ella.' },
  { id: 'camarinas', nombre: 'Camariñas', foto: 'camarinas', etapas: [5, 6], papel: 'Final de la etapa 5', nota: 'De todo, y casi todo junto al puerto. Buena base para las etapas 5 y 6.' },
  { id: 'ponte-do-porto', nombre: 'A Ponte do Porto y Cereixo', foto: 'ponte-do-porto', etapas: [6], papel: 'Etapa 6, km 13', nota: 'Tiendas, farmacia y sitios para comer donde el camino cruza el río Grande.' },
  { id: 'lago', nombre: 'Leis y Praia do Lago', foto: 'praia-do-lago', etapas: [6], papel: 'Etapa 6, desde el km 20', nota: 'Campings y pensiones junto a la playa. Sirven para partir en dos la etapa más larga.' },
  { id: 'os-muinos', nombre: 'Os Muíños y Moraime', foto: 'os-muinos', etapas: [6], papel: 'Etapa 6, km 25', nota: 'Dos cafés, una farmacia y algunas camas a pocos kilómetros de Muxía.' },
  { id: 'muxia', nombre: 'Muxía', foto: 'muxia', etapas: [6, 7], papel: 'Final de la etapa 6', nota: 'De todo. Aquí empiezan los albergues, porque llega también el Camino de Santiago.', taxi: '981742070' },
  { id: 'tourinan', nombre: 'Touriñán', foto: 'faro-tourinan', etapas: [7], papel: 'Etapa 7, desde el km 15', nota: 'Dos alojamientos y poco más. Lleva la comida del día desde Muxía.' },
  { id: 'nemina', nombre: 'Nemiña', foto: 'praia-de-nemina', etapas: [7, 8], papel: 'Final de la etapa 7', nota: 'Restaurantes al lado de la playa y unas pocas casas donde dormir. Reserva con tiempo.' },
  { id: 'lires', nombre: 'Lires', foto: 'lires', etapas: [8], papel: 'Etapa 8, km 5', nota: 'Aldea con muchas casas rurales y varios sitios para comer, a cinco kilómetros de Nemiña.' },
  { id: 'fisterra', nombre: 'Fisterra', foto: 'fisterra', etapas: [8], papel: 'Final del Camiño', nota: 'La oferta más grande de toda la ruta, del albergue al hotel dentro del faro.', taxi: '981740255' },
];
export const cuantos = (p: string, t: string) => [...servicios, ...soloOficial].filter((s) => s.p === p && s.t === t).length;
/** Centro de un pueblo: la mediana de los servicios que tiene junto al camino, para que uno apartado no lo arrastre. */
export function centro(p: string): [number, number] {
  const todos = servicios.filter((s) => s.p === p), junto = todos.filter((s) => s.d < 700), de = junto.length ? junto : todos, m = (i: 0 | 1) => de.map((s) => s.x[i]).sort((a, b) => a - b)[de.length >> 1];
  return [m(0), m(1)];
}
