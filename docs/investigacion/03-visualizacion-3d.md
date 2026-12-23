# Visualización 3D de las rutas

## Decisión

**MapLibre GL JS 6.23.1 con relieve propio del IGN**, servido desde el mismo repositorio, y un mapa pintado por nosotros como un grabado. La foto aérea del PNOA es opcional y viene del servidor del IGN. No hay claves, cuotas ni servidores propios.

- **Frente a CesiumJS:** pesa unas cuatro veces menos en JavaScript y da gratis la traza pegada al relieve, los rótulos y la foto. Cesium brilla con el globo entero o con edificios 3D, que aquí no hacen falta. Con relieve propio llega sin sombreado y enseña el logotipo de Cesium ion.
- **Frente a three.js:** three.js fue el más ligero y el más fluido. A cambio habría que escribir y mantener a mano las teselas, los niveles de detalle, los controles táctiles, los rótulos y la foto. Es la alternativa si algún día se quiere una maqueta cerrada de una sola etapa.
- **deck.gl:** descartado sin prototipo. Añade capas de datos sobre un mapa como MapLibre, pero no aporta nada que falte aquí.

## Comparación medida

Misma etapa (la 5), mismos datos y misma cámara. El equipo de pruebas no tiene tarjeta gráfica: WebGL corre por software. **Los tiempos solo sirven para comparar los motores entre sí**, no predicen lo que verá una persona.

| Medido | MapLibre 6.23.1 | CesiumJS 1.148.1 | three.js 0.188.0 |
|---|---|---|---|
| JavaScript transferido | 274 KB, más el proceso auxiliar (144 KB) | 1.753 KB | 139 KB |
| Relieve transferido | 636 KB | 403 KB | 291 KB |
| Peticiones | 29 | 33 | 8 |
| Tiempo hasta quedar en reposo (escritorio) | 8,2 s | 24,2 s | 0,33 s |
| Memoria JS | 35 MB | 103 MB | 45 MB |
| Mediana por fotograma en vuelo, escritorio / móvil simulado | 543 / 750 ms | 519 / 248 ms | 92 / 51 ms |

MapLibre salía mal en fluidez. Al quitar el sombreado y el color por altitud calculados en vivo, un recorrido fijo bajó de 14,0 a 6,1 s y el peor fotograma de 1.609 a 310 ms. Por eso el mapa final lleva el sombreado **ya pintado en las teselas**: es más rápido y además tiene el aspecto de grabado de la marca. En la web terminada, en la etapa 3 y en el mismo equipo, el vuelo da una mediana de 150 ms en escritorio y 117 ms en móvil simulado, con tirones de 0,8 a 1 s mientras llegan teselas. No es la misma escena que la tabla, así que la mejora es orientativa.

| Según documentación | Dato |
|---|---|
| Licencias | MapLibre BSD-3, CesiumJS Apache-2.0, three.js MIT |
| Requisito de MapLibre 6 | [WebGL2](https://newreleases.io/project/github/maplibre/maplibre-gl-js/release/v6.0.0-2) |
| Cesium ion | El plan gratuito es para uso personal o no comercial; [precios](https://cesium.com/platform/cesium-ion/pricing/). CesiumJS [funciona sin ion](https://community.cesium.com/t/is-it-possible-to-use-cesiumjs-without-cesiumion/13587) |
| GitHub Pages | [1 GB por sitio y 100 GB al mes orientativos](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) |

Estos enlaces se consultaron a través de un buscador, no abriendo cada página.

## Peso en la web terminada

| | Comprimido |
|---|---|
| Al entrar en una etapa, por el mapa: JS y CSS propios, lámina y trazas | unos 230 KB |
| Al abrir el 3D: MapLibre y nuestro módulo | 266 KB, más 144 KB del proceso auxiliar y 10 KB de CSS |
| Teselas al abrir la etapa 3: escritorio / móvil | 1.114 KB / 219 KB |
| Datos en el repositorio (`public/mapa`) | 15,9 MB en 716 archivos |

## Datos, licencias y atribución

| Dato | Fuente | Licencia y texto visible |
|---|---|---|
| Traza | OpenStreetMap, relación 11518526 y sus ocho etapas | ODbL. "© colaboradores de OpenStreetMap" |
| Relieve | IGN, MDT05 cerca de la ruta y MDT25 alrededor, por WCS | CC BY 4.0. "Obra derivada de MDT05 y MDT25 CC-BY 4.0 scne.es" |
| Grabado, láminas y máscara del mar | Dibujo propio a partir de ese relieve | La misma del relieve |
| Foto aérea | WMTS del IGN: Sentinel-2 de lejos, PNOA de cerca | CC BY 4.0. "PNOA CC-BY 4.0 scne.es" |
| Coordenadas de los faros | Informe 02, apartado 4.2 | Ver ese informe |

**Pendiente:** la [licencia del IGN](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf) pide poner también la fecha del producto ("Obra derivada de PNOA 2010-2013 CC-BY scne.es"). No la he encontrado en el servicio de descarga y no la he inventado. Se obtiene con el selector de <https://www.scne.es/productos.html>.

Relieves descartados: el de AWS (terrarium) es aquí un modelo de 25 m que rebaja Cabo Touriñán de 84 a 72 m y borra islotes. Mapterhorn tiene buen detalle, pero ruido en el mar.

## La traza abierta frente a la oficial

El trazado oficial se usó solo como referencia de medida, en local. Ni él ni nada derivado de él está en el repositorio. La traza de OSM es continua, sin saltos dentro de las etapas ni entre ellas.

| Etapa | km OSM | km web oficial | Subida / bajada | Oficial a menos de 25 m de OSM | Separación máxima | Tramos a más de 50 m |
|---|---|---|---|---|---|---|
| 1 | 22,2 | 21,3 | +538 / −538 | 99,3 % | 92 m | 0,1 km |
| 2 | 26,7 | 27,1 | +623 / −631 | 92,9 % | 129 m | 1,1 km |
| 3 | 24,9 | 25,3 | +503 / −498 | 86,5 % | 317 m | 3,1 km |
| 4 | 18,0 | 18,0 | +276 / −280 | 96,0 % | 93 m | 0,1 km |
| 5 | 23,6 | 23,8 | +314 / −317 | 90,0 % | 251 m | 1,2 km |
| 6 | 32,3 | 32,6 | +468 / −463 | 97,3 % | 210 m | 0,5 km |
| 7 | 25,3 | 25,3 | +903 / −902 | 94,7 % | 207 m | 1,1 km |
| 8 | 26,8 | 26,9 | +879 / −773 | 91,2 % | 208 m | 1,9 km |
| **Total** | **199,7** | **200,3** | **+4.504 / −4.402** | | | **9,1 km** |

Los tramos separados son variantes, no huecos. Los mayores: etapa 8 desde el km 10,6 (1,8 km), etapa 3 desde los km 9,9 y 23,9 (1,1 y 1,3 km) y etapa 7 desde el km 15,6 (0,8 km). **No sé cuál de las dos líneas es la buena en cada uno**: debería decirlo alguien que conozca el terreno, y corregirse en OpenStreetMap.

El desnivel es cálculo propio: altitud del MDT05 cada 10 m, suavizada, sin contar cambios de menos de 3 m. Otro método daría otra cifra.

## Riesgos

- **No es navegación.** Con variantes de hasta 317 m, el mapa sirve para conocer la ruta, no para seguirla en el acantilado.
- **Sin prueba en aparatos reales.** Falta abrirlo en un móvil modesto y en Safari. El vuelo baja la resolución una vez si el equipo va lento.
- **La foto depende del IGN.** Si su servidor cae, el modo foto se queda sin imagen; el grabado sigue.
- **Precisión del relieve.** Alturas redondeadas a 0,5 m y exageradas 1,35 veces en el dibujo. El perfil muestra la altitud real.
- **Datos congelados.** Si cambia la traza en OSM hay que regenerar; los pasos están en `src/mapa/herramientas/LEEME.txt`.
