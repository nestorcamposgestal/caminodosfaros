# O Camiño dos Faros: investigación externa

Fuente de datos para la web nueva, no borrador de textos. Consulta: 22 de diciembre de 2026.
La web oficial la recorre otro informe; aquí solo se cita cuando una noticia o un dato remite a ella.

## Índice

1. [Cómo leer este documento](#1-cómo-leer-este-documento)
2. [El Camiño: origen, estado y cifras](#2-el-camiño-origen-estado-y-cifras)
3. [Las ocho etapas](#3-las-ocho-etapas)
4. [Los faros y su luz](#4-los-faros-y-su-luz)
5. [Historia y relatos](#5-historia-y-relatos)
6. [Naturaleza y normas de protección](#6-naturaleza-y-normas-de-protección)
7. [Información práctica](#7-información-práctica)
8. [Referentes de diseño](#8-referentes-de-diseño)
9. [Fotografías con licencia libre](#9-fotografías-con-licencia-libre)
10. [Discrepancias entre fuentes](#10-discrepancias-entre-fuentes)
11. [Huecos pendientes](#11-huecos-pendientes)

---

## 1. Cómo leer este documento

| Marca | Significado |
| --- | --- |
| **Confirmado** | Fuente oficial abierta, o dos fuentes independientes que coinciden |
| **Una fuente** | Solo lo dice la fuente enlazada. Publicable citándola |
| **Sin confirmar** | Las fuentes chocan o la única que hay es débil. No publicar como hecho |
| (B) | Leído en el extracto del buscador, no en la página: el sitio cortaba la conexión o devolvía 403 |

Abreviaturas de fuente: **IHM** = Instituto Hidrográfico de la Marina, Libro de Faros;
**AP** = Autoridad Portuaria de A Coruña, responsable de estos faros; **WP** = Wikipedia.

---

## 2. El Camiño: origen, estado y cifras

### Origen

| Dato | Estado | Fuente |
| --- | --- | --- |
| Primera salida: 7 de diciembre de 2012, desde Malpica | Confirmado | [gl.wikipedia](https://gl.wikipedia.org/wiki/Camiño_dos_Faros), [elDiario.es](https://www.eldiario.es/viajes/ocho-etapas-frente-mar-camino-faros-ruta-recorre-costa-da-morte-acantilados-playas-salvajes_1_13252749.html) (solo el año) |
| Cuántos eran: "cuatro amigos y dos perros" o "seis trasnos y dos perros" | **Sin confirmar** | Lo primero, [gl.wikipedia](https://gl.wikipedia.org/wiki/Camiño_dos_Faros); lo segundo, un folleto de la propia asociación (B) |
| El primer recorrido completo terminó en enero de 2013 | Una fuente | [es.wikipedia](https://es.wikipedia.org/wiki/Camino_de_los_faros) |
| La asociación nace el 21 de diciembre de 2013 | Una fuente (web oficial, B) | Cotejar con el informe de la web oficial |
| Se llaman *trasnos*, por los duendes de la tradición gallega | Confirmado | [elDiario.es](https://www.eldiario.es/viajes/ocho-etapas-frente-mar-camino-faros-ruta-recorre-costa-da-morte-acantilados-playas-salvajes_1_13252749.html) |

### Cifras

| Cifra | Valor | Nota |
| --- | --- | --- |
| Longitud | 200 km | Suma de etapas oficiales: 200,3 km. La traza de OpenStreetMap que usa este repositorio (`src/data/perfiles.json`) da 199,7 km. [Moon & Honey](https://www.moonhoneytravel.com/camino-dos-faros-lighthouse-way/) da 203 (B) |
| Etapas | 8 | Media de 25 km |
| Desnivel acumulado | Entre 4.500 y 5.000 m | La asociación habla de unos 5.000; el perfil del repositorio suma 4.504 de subida; [vivecamino](https://vivecamino.com/camino-dos-faros:-ruta,-mapa-y-etapas-no-610/) suma 3.889. Ver la sección 10 |
| Punto más alto | Monte Castelo de Lourido, 312 m (etapa 3) | [gl.wikipedia](https://gl.wikipedia.org/wiki/Camiño_dos_Faros). El perfil del repositorio llega a 305 |
| Concellos | 9: Malpica, Ponteceso, Cabana de Bergantiños, Laxe, Vimianzo, Camariñas, Muxía, Cee, Fisterra | [gl.wikipedia](https://gl.wikipedia.org/wiki/Camiño_dos_Faros) |

### Señalización y estado legal

La ruta **no está homologada y nunca ha sido un GR**. Se sigue por puntos y flechas verdes, pintados
**solo en el sentido Malpica-Fisterra** (confirmado: gl.wikipedia, elDiario.es).

| Fecha | Qué pasó | Fuente |
| --- | --- | --- |
| 2018-2019 | La asociación prepara el expediente de sendero de gran recorrido y presenta el documento ambiental | [La Voz de Galicia](https://www.lavozdegalicia.es/noticia/carballo/2025/06/26/pillara-especies-protegidas-comprometen-span-langglcamino-dos-farosspan/0003_202506C26C1999.htm) |
| Octubre de 2020 | Deja de promover y mantener el camino | [elDiario.es](https://www.eldiario.es/viajes/ocho-etapas-frente-mar-camino-faros-ruta-recorre-costa-da-morte-acantilados-playas-salvajes_1_13252749.html) (el año) |
| 7 de diciembre de 2022 | Da por terminado el proyecto de homologación | Web oficial (B): [homologación](https://www.caminodosfaros.com/homologacion/) |
| Junio de 2025 | Se conoce la respuesta de la Xunta, seis años después. Pide desvíos por la píllara das dunas y la flora protegida | [La Voz](https://www.lavozdegalicia.es/noticia/carballo/2025/06/26/pillara-especies-protegidas-comprometen-span-langglcamino-dos-farosspan/0003_202506C26C1999.htm), [Diario de Bergantiños](https://www.diariodebergantinos.com/articulo/bergantinos/cambios-propuestos-camino-faros-supondrian-acabar-ruta-como-conocemos-5344753), [El Correo Gallego](https://www.elcorreogallego.es/concellos/2025/06/25/camino-faros-ruta-sonada-seis-119045584.html) (B) |

Zonas donde la Xunta pidió desvíos, según esas noticias: Seiruga, Barizo, A Ermida, Laxe, Monte Branco,
Soesto, O Trece, Reira, A Pedrosa, Ariño, Lourido, O Rostro y Mar de Fóra. La asociación publica trazados
alternativos: **conviene comprobar en su web cuál es el vigente antes de publicar una traza**.

### No confundir con el Camiño do Litoral

Existe desde este verano una ruta distinta, pública y señalizada. Quien busque "camino de la costa" en Galicia
encontrará las dos, así que la web debería explicarlo en una línea.

| | O Camiño dos Faros | Camiño do Litoral |
| --- | --- | --- |
| Quién | Asociación de voluntarios | Xunta de Galicia |
| Recorrido | Malpica-Fisterra | Ribadeo-A Guarda |
| Longitud | 200 km, 8 etapas | Más de 1.370 km, 52 etapas, 78 concellos |
| Señales | Puntos y flechas verdes | Paneles con QR, app propia |
| Para | A pie | A pie o en bici |

Fuentes: [Xunta](https://www.xunta.gal/es/notas-de-prensa/-/nova/027346/xunta-avanza-que-esta-semana-quedara-finalizada-senalizacion-las-52-etapas-del),
[Qué! (activado el 28 de agosto de 2026)](https://www.que.es/2026/09/04/camino-del-litoral-galicia-ruta/).

### Eco en prensa

- [The Washington Post, 6 de junio de 2019](https://www.washingtonpost.com/lifestyle/travel/hiking-spains-luminous-lighthouse-way/2019/06/06/22fc5d40-8186-11e9-bce7-40b4105f7ca0_story.html) (B).
- [Forbes, 16 de junio de 2019](https://www.forbes.com/sites/jeaninebarone/2019/06/16/why-hiking-spains-lighthouse-way-trail-is-a-must-do/) (B).
- Guía en inglés de la editorial [Cicerone](https://www.cicerone.co.uk/walking-the-camino-dos-faros).

### Salidas de grupo

La asociación organiza cada año el recorrido por etapas, una cada dos semanas desde el tercer domingo de marzo
(web oficial, B). Las fechas cambian: enlazar, no copiar.

---

## 3. Las ocho etapas

### Distancia y desnivel, fuente a fuente

| Nº | Etapa | km oficial y gl.WP | km traza OSM | Otras cifras de km | Subida OSM (m) | Desnivel [vivecamino](https://vivecamino.com/camino-dos-faros:-ruta,-mapa-y-etapas-no-610/) (m) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Malpica-Niñóns | 21,3 | 22,2 | 21,9 (edición 8); 22 (Picuco) | 538 | 459 |
| 2 | Niñóns-Ponteceso | 27,1 | 26,7 | 26,1; 25 (Picuco); 25,7 y 713 m ([Bikemap](https://www.bikemap.net/en/r/4798257), B) | 623 | 516 |
| 3 | Ponteceso-Laxe | 25,3 | 24,9 | 25,2; 24 (Picuco) | 503 | 217 |
| 4 | Laxe-Arou | 18,0 | 18,0 | 17,7 | 276 | 204 |
| 5 | Arou-Camariñas | 23,8 | 23,6 | 22,7 | 314 | 296 |
| 6 | Camariñas-Muxía | 32,6 | 32,3 | 32; 34,2 (Moon & Honey, B) | 468 | 470 |
| 7 | Muxía-Nemiña | 25,3 | 25,3 | 24,3; 24 (Picuco) | 903 | 912 |
| 8 | Nemiña-Cabo Fisterra | 26,9 | 26,8 | 26,2; 28 (Picuco) | 879 | 815 |
| | **Total** | **200,3** | **199,7** | | **4.504** | **3.889** |

- "OSM" es `src/data/perfiles.json`, calculado en este repositorio. Es la única serie homogénea: usarla para los
  gráficos y dar el kilometraje oficial en el texto.
- "Edición 8" es la programación de grupo de la asociación ([enlace](https://www.caminodosfaros.com/edicion8/), B).
- [Picuco](https://www.picuco.com/es-es/trips/travesias-expediciones/camino-faros-galicia/) reparte distinto las
  etapas 4 y 5 (Laxe-Camariñas, 28 km), por lo que ahí no es comparable.
- El desnivel de vivecamino en la etapa 3 (217 m) no puede ser: la etapa sale del nivel del mar y pasa por una cima
  de 312 m. **Descartarlo.**

### Dificultad

Las fuentes externas no usan una escala común; esto es lo que coinciden en señalar:

| Etapa | Consenso | Fuentes |
| --- | --- | --- |
| 1 | Exigente en el tramo de Nariga, unos 5 km de subidas y bajadas | vivecamino, gl.wikipedia |
| 2 | Dura al principio (A Tremosa, km 7-10), llana al final | vivecamino, gl.wikipedia, lectores de [Cicerone](https://www.cicerone.co.uk/walking-the-camino-dos-faros) |
| 3 | Interior, con más asfalto y una subida larga | vivecamino |
| 4 | La más corta y de las más asequibles | vivecamino, elDiario.es |
| 5 | Ondulada y expuesta, sin grandes desniveles | vivecamino |
| 6 | La más larga y la más suave | vivecamino, elDiario.es |
| 7 | **La más dura** | vivecamino, elDiario.es, gl.wikipedia |
| 8 | Dura, sobre todo en la segunda mitad | vivecamino |

Rampas de la etapa 7 según gl.wikipedia (una fuente): subida al Pedrouzo (269 m), 2 km a cerca del 13 %; bajada a
Moreira, 600 m al 25 %.

### Lugares en orden

Orden de [gl.wikipedia](https://gl.wikipedia.org/wiki/Camiño_dos_Faros), en el sentido de la marcha.

**1. Malpica-Niñóns.** Porto de Malpica; Area Maior; Canido; Seaia; fuente y ermita de Santo Hadrián, con vista a
las Sisargas; coído de Fontán; Beo; Entretorres (castro marítimo); rego do Esteiro; Seiruga; Barizo; punta do Cabalo;
As Ensubelas; Alto da Barreira; faro de Punta Nariga; Penas do Rubio; enseada do Lago; Niñóns.

**2. Niñóns-Ponteceso.** Niñóns; O Morro; Niño do Corvo; porto de Santa Mariña; Alto do Bravío; A Barda; costa da
Tremosa; aldea do Roncudo; faro Roncudo; Corme; Arnela; Osmo; A Ermida (illa da Estrela); Río Covo; monte da Facha;
Balarés; furna do Encanto e illa Tiñosa; dunas de Monte Branco y A Barra; observatorio de aves; dique do Couto; casa
natal de Eduardo Pondal; Ponteceso.

**3. Ponteceso-Laxe.** Puente y estuario do Anllóns; observatorio da Urixeira; A Telleira; Rego dos Muíños (24
molinos en 3,5 km); castro de Borneiro; dolmen de Dombate; Fontefría; monte Castelo de Lourido (312 m); Canduas;
O Taboído; Rebordelo; San Pedro; A Cormellana; muíños de Frexufre; praia de Laxe.

**4. Laxe-Arou.** Santa María da Atalaia; monte da Insua; faro de Laxe; furna da Espuma; praia dos Cristais; enseada
da Baleeira; peñón de Soesto; Soesto; Arnado; laguna, dunas y praia de Traba; Boaño y Mórdomo; coídos (400 m en
Vimianzo); Camelle; Museo de Man; coído dos Xurelos; porto da Lagoa; Arou.

**5. Arou-Camariñas.** Arou; Xan Ferreiro; mirador y praia de Lobeiras; porto de Santa Mariña; cabo Veo (mitad del
Camiño); camariñal; duna de Monte Branco; praia do Trece; Cemiterio dos Ingleses; Punta Boi; Reira; Area Longa; Balea;
A Pedrosa; faro Vilán; ermita da Virxe do Monte; praia do Lago; castelo do Soberano; porto de Camariñas.

**6. Camariñas-Muxía.** Area da Vila; Lingunde; enseada da Basa; Xaviña; Area Branca; Ariño; Tasaraño; Dor; Allo;
Ponte do Porto; Cereixo (molino de mareas, iglesia románica, carballo centenario, Torres); Furna do Sapo; Area Grande;
Leis; faro y praia do Lago; Merexo; Os Muíños (río Negro); Area Maior; Chorente; Espiñeirido; A Cruz; Muxía; Santa
María; monte Corpiño; santuario da Virxe da Barca; faro; A Ferida; praia do Coído.

**7. Muxía-Nemiña.** O Coído; Lourido; coído da Agra; monte Cachelmo y furna da Buserana; Arnela; Punta Buitra; coído
y bosque de Cuño; monte Pedrouzo (269 m); ribeira de Viseo; Moreira; cabo y faro Touriñán; O Talón; Nemiña.

**8. Nemiña-Cabo Fisterra.** Nemiña; ría de Lires, que se rodea por Vaosilveiro; Lires; Area Pequena y Area Grande;
A Mexadoira; praia do Rostro (unos 2 km de arena); Punta do Rostro; Castromiñán; Arnela; Punta Robaleira; cabo da Nave
(de 40 a 220 m en 2,5 km); Corticeiras; Mar de Fóra; monte do Facho; faro de Fisterra.

**Avisos de seguridad por lugar** (gl.wikipedia y extractos de la guía oficial):

| Lugar | Etapa | Qué hacer |
| --- | --- | --- |
| Rego do Esteiro, antes de Seiruga | 1 | Puede exigir descalzarse; de enero a marzo hay alternativa desde Beo |
| Costa da Tremosa | 2 | Tramo duro, evitable |
| Tramos de orilla de la ría de Camariñas | 6 | Con marea baja |
| Ría de Lires | 8 | No vadear: rodear por el puente |
| Punta Nariga, Pedrouzo, cabo da Nave | 1, 7, 8 | Expuestos al viento |

---

## 4. Los faros y su luz

### 4.1 Ritmo real, para la animación

Todas las secuencias salen de los datos públicos que carga la
[aplicación del Libro de Faros del IHM](https://ideihm.covam.es/apps_ihm/librofaros/index.html)
([fichero GeoJSON](https://ideihm.covam.es/XML/luces_crudas_v2.geojson), actualizado el 22/12/2026) y
**coinciden con las fichas de la AP en todos los faros**. La suma de cada secuencia da exactamente el periodo.

| Faro | Característica (IHM) | En español | Secuencia en milisegundos (luz, oscuridad, luz...) | Estado |
| --- | --- | --- | --- | --- |
| Illas Sisargas | Fl(3)W 15s | GpD(3) B 15s | 200, 2800, 200, 2800, 200, 8800 | Confirmado |
| Punta Nariga | Fl(3+1)W 20s | GpD(3+1) B 20s | 100, 2400, 100, 2400, 100, 7400, 100, 7400 | Confirmado. **Hoy apagado, ver abajo** |
| Punta Roncudo | Fl W 6s | D B 6s | 1000, 5000 | Confirmado |
| Punta Laxe | Fl(5)W 20s | GpD(5) B 20s | 100, 2400, 100, 2400, 100, 2400, 100, 2400, 100, 9900 | Confirmado |
| Cabo Vilán | Fl(2)W 15s | GpD(2) B 15s | 500, 3500, 500, 10500 | Confirmado |
| Punta da Barca (Muxía) | Oc W 4s | Oc B 4s | 3000, 1000 | Confirmado |
| Cabo Touriñán | Fl(2+1)W 15s | GpD(2+1) B 15s | 200, 2200, 200, 6100, 200, 6100 | Confirmado |
| Cabo Fisterra | Fl W 5s | D B 5s | 300, 4700 | Confirmado |
| Punta do Lago (etapa 6) | Dir Oc(2)WRG 6s | Oc(2) BRV 6s, direccional | 3000, 1000, 1000, 1000 | IHM. ibiblio habla de dos destellos: manda el IHM |
| Cabo Cee (fuera de ruta) | Fl(5)W 13s | GpD(5) B 13s | 500, 1500, 500, 1500, 500, 1500, 500, 1500, 500, 4500 | Confirmado |

Claves para quien lo programe:

- **Muxía es al revés que los demás**: es una luz de *ocultaciones*. Está encendida y se apaga un segundo de cada
  cuatro. Animarla como un destello sería un error.
- **Punta Nariga figura "Apagada (T)"** (temporalmente) en el Libro de Faros a 22/12/2026. Su ritmo es correcto, pero
  la web no debería decir que hoy se ve. Comprobarlo antes de publicar.
- Los destellos de Nariga y Laxe duran 0,1 s: a 60 fotogramas por segundo son 6 fotogramas. Un pequeño halo de caída
  ayuda a que se vean sin falsear el ritmo.
- Ninguno pasa de un destello cada 2 segundos, lejos del límite de tres por segundo de las pautas de accesibilidad.
  Aun así, respetar `prefers-reduced-motion`.
- Fisterra tiene un sector oscuro hacia el este (AP, B): no se ve desde todos los rumbos.

### 4.2 Posición, tamaño y alcance

Coordenadas del IHM en grados decimales (latitud, longitud). Contrastadas con las fichas de turismo.gal en Sisargas,
Nariga, Laxe, Vilán, Touriñán y Fisterra: **confirmadas**.

| Faro | Nº nacional / internacional | Coordenadas | Alcance en millas náuticas: IHM / AP / WP | Altura de torre (m) | Plano focal (m) AP e ibiblio | Elevación IHM (m) |
| --- | --- | --- | --- | --- | --- | --- |
| Illas Sisargas | 03730 / D1728 | 43.35990, -8.84456 | 23 / 23 / 22 | **Sin confirmar**: 16 IHM, 11 AP, 10 WP | 110 | 99 |
| Punta Nariga | 03735 / D1729 | 43.32068, -8.91006 | 22 / 22 / 22 | 39 (gl.WP: 38) | 55 | 55 |
| Punta Roncudo | 03750 / D1730 | 43.27493, -8.99051 | 10 / 10 / 13 | 11 (IHM: 27, probable errata) | 38 | 38 |
| Punta Laxe | 03760 / D1732 | 43.23215, -9.01123 | 20 / 22 / 23 | 11 | 66 | 55 |
| Cabo Vilán | 03800 / D1736 | 43.16035, -9.21138 | 28 / 28 / 28 | 25 (gl.WP: 24) | 104 | 79 |
| Punta da Barca | 03810 / D1737 | 43.11306, -9.21973 | 10 / 10 / 6 | 11 | 13 | 13 |
| Cabo Touriñán | 03880 / D1740 | 43.05338, -9.29815 | 24 / 24 / 24 | 14 (WP: 11) | 65 | 51 |
| Cabo Fisterra | 03900 / D1742 | 42.88234, -9.27200 | 23 / 23 / 23 | 17 | 143 | 126 |
| Punta do Lago | 03830 / D1738 | 43.11018, -9.16608 | 6 blanco, 4 rojo y verde / - / - | 7 | 15 (solo ibiblio) | 8 |
| Cabo Cee | 03930 / D1760 | 42.91640, -9.18371 | 10 / 10 / 7 | 8 | 27 | 19 |

**Alcance**: usar siempre la cifra del IHM. Una milla náutica son 1,852 km, así que Vilán, el de más alcance del
Camiño, llega a unos 52 km.

**Plano focal: sin confirmar.** En Vilán, Fisterra, Touriñán, Laxe, Sisargas y Cee, la elevación del IHM más la altura
de la torre da justo la cifra de la AP (79 + 25 = 104; 126 + 17 = 143). Todo indica que el IHM publica ahí la cota del
terreno, pero su propia leyenda dice otra cosa. Recomendación: mostrar la cifra de la AP, que ibiblio repite, como
"altura de la luz sobre el mar". turismo.gal da 75 en Vilán y 138 en Fisterra; gl.wikipedia, 61 en Touriñán.

Fuentes de la tabla: IHM (arriba); fichas de la AP, todas (B):
[Sisargas](https://www.puertocoruna.com/faro-illas-sisargas),
[Nariga](https://www.puertocoruna.com/faro-de-punta-nariga),
[Roncudo](https://www.puertocoruna.com/punta-roncudo),
[Laxe](https://www.puertocoruna.com/punta-laxe),
[Vilán](https://www.puertocoruna.com/faro-de-cabo-vilan),
[Barca](https://www.puertocoruna.com/punta-de-a-barca),
[Touriñán](https://www.puertocoruna.com/faro-de-cabo-tourinan),
[Fisterra](https://www.puertocoruna.com/faro-de-cabo-fisterra),
[Cee](https://www.puertocoruna.com/faro-de-cabo-de-cee);
[ibiblio, Lighthouse Directory](https://ibiblio.org/lighthouse/esgaw.htm);
[WP, lista de faros de España](https://en.wikipedia.org/wiki/List_of_lighthouses_in_Spain).
En las fichas de la AP las etiquetas de altura parecen cruzadas ("altura del plano focal" es la torre).

Otras luces pequeñas del recorrido, todas del IHM:

| Luz | Etapa | Coordenadas | Característica | Alcance |
| --- | --- | --- | --- | --- |
| Dique de Malpica (03715) | 1, junto a la salida | 43.32196, -8.80213 | Fl G 3s, verde (500, 2500) | 5 M |
| Punta Villueira, enfilación de Camariñas (03820) | 5 | 43.12320, -9.19281 | Fl W 5s (1000, 4000) | 10 M |
| Enfilación posterior de Camariñas (03821) | 5 | 43.12406, -9.18536 | Dir Iso W 4s (2000, 2000) | 13 M |

### 4.3 Año, autor e historia

| Faro | Año | Autor | Datos con historia |
| --- | --- | --- | --- |
| **Illas Sisargas** | 1853 (encendido el 29 de junio); luz actual desde 1915 | Celedonio de Uribe; reforma de Salvador López Miño | Vecinos de Malpica subieron las piedras a mano (AP). Hubo fareros por turnos hasta 2002. En 1922 siete marineros estuvieron a punto de morir llevando víveres. Se ve desde la etapa 1, no se pisa |
| **Punta Nariga** | Edificio de 1995; en servicio en 1998 (WP: 1997) | César Portela | El más moderno de Galicia. Granito de Porriño en forma de proa, con *O Atlante*, escultura de Manolo Coia |
| **Punta Roncudo** | 1920 | Sin confirmar | El nombre viene del ronquido del mar. Las cruces blancas recuerdan a percebeiros muertos |
| **Punta Laxe** | 1920; faro desde 1995 o 1996, antes baliza | Sin confirmar | Gemelo del Roncudo. Al lado, *A Espera*, de Iria Rodríguez: una mujer que aguarda a un marinero |
| **Cabo Vilán** | Primitivo de 1854; actual encendido el 15 de enero de 1896 | Francisco Lizárraga y Adolfo Pequeño | **Primer faro eléctrico de España.** El viejo dejaba un ángulo ciego y el naufragio del *Serpent* aceleró el relevo. Un túnel de 150 peldaños une la vivienda y la torre. Hoy tiene centro de interpretación |
| **Punta da Barca** | 1926 (ibiblio: 1928; lista de gl.WP: 1898, errata probable) | Sin confirmar | Al pie del santuario, entre las piedras de la leyenda |
| **Cabo Touriñán** | 15 de diciembre de 1898; torre actual de 1981 | Sin confirmar | En el cabo más occidental de la España peninsular. Conserva la torre vieja, sin uso |
| **Cabo Fisterra** | 1853 | Félix Uhagón (solo fuentes turísticas: sin confirmar) | Final del Camiño. Su sirena de niebla es la *Vaca de Fisterra* (1888 o 1889). El antiguo Semáforo, de 1879, es hoy hotel |
| Cabo Cee (fuera de ruta) | 31 de julio de 1860 | Sin confirmar | En la ría de Corcubión |

Fuentes: fichas de la AP (B); ibiblio; gl.wikipedia
([Sisargas](https://gl.wikipedia.org/wiki/Faro_das_illas_Sisargas),
[Nariga](https://gl.wikipedia.org/wiki/Faro_de_Punta_Nariga),
[Vilán](https://gl.wikipedia.org/wiki/Faro_de_cabo_Vilán),
[Touriñán](https://gl.wikipedia.org/wiki/Faro_de_cabo_Touriñán),
[Fisterra](https://gl.wikipedia.org/wiki/Faro_de_Fisterra));
[blog de Turismo de Galicia](https://blog.turismo.gal/tour-of-the-costa-da-morte-lighthouses/);
turismo.gal ([Vilán](https://www.turismo.gal/recurso/-/detalle/6676/faro-do-cabo-vilan),
[Nariga](https://www.turismo.gal/recurso/-/detalle/36827/punta-nariga),
[Laxe](https://www.turismo.gal/recurso/-/detalle/7541/faro-de-laxe),
[Touriñán](https://www.turismo.gal/recurso/-/detalle/19751/cabo-tourinan),
[Fisterra](https://www.turismo.gal/recurso/-/detalle/6663/cabo-fisterra),
[Sisargas](https://www.turismo.gal/recurso/-/detalle/36828/illas-sisargas)).

**Dos tópicos que no hay que repetir**

- Fisterra no es el punto más occidental de Europa (es el Cabo da Roca, en Portugal) ni de Galicia: Touriñán está más
  al oeste ([gl.wikipedia](https://gl.wikipedia.org/wiki/Cabo_Touriñán); se comprueba con las coordenadas del IHM).
- En cambio sí es cierto que la **última puesta de sol de la Europa continental** se ve en esta costa del 24 de marzo
  al 23 de abril y del 18 de agosto al 19 de septiembre, desde Touriñán, el monte Veladoiro o el Pindo
  ([Turismo de Galicia](https://www.turismo.gal/que-facer/alen-do-solpor/o-derradeiro-solpor?langId=es_ES)). El blog
  del mismo organismo empieza el primer periodo el 22 de marzo y lo acaba el 25 de abril: usar la primera.

### 4.4 La farera de Vilán

Cristina Fernández Pasantes ganó la plaza en 1972, con 22 años, y fue **la segunda farera de España, no la primera**.
Era taquígrafa desde los 14; se presentó a la oposición animada por su novio, Antonio Alonso, hijo del farero de
Vilán. Fuentes: [Vice](https://www.vice.com/es/article/farera-costa-da-morte/),
[Semana](https://www.semana.com/turismo/articulo/la-mujer-que-ilumina-a-los-barcos-para-evitar-naufragios/202427/).
Vice escribe que llevaba 43 años viviendo en el faro. **Sin confirmar** si hoy sigue en activo: no escribirlo en
presente.

---

## 5. Historia y relatos

### 5.1 Naufragios

| Barco | Fecha | Lugar | Qué pasó | Estado |
| --- | --- | --- | --- | --- |
| Armada de Martín de Padilla | Octubre de 1596 | Fisterra | 25 barcos perdidos. Muertos: 1.706 ([blog turismo.gal](https://blog.turismo.gal/tour-of-the-costa-da-morte-lighthouses/)) o 1.723 (gl.wikipedia) | Cifra sin confirmar |
| HMS *Captain* | 1870 | Frente a Fisterra | 482 muertos según AP y gl.wikipedia; otra fuente, 453 | Cifra sin confirmar |
| *Iris Hull* | 1883 | Punta do Boi | 37 víctimas ([gl.wikipedia](https://gl.wikipedia.org/wiki/Costa_da_Morte)) | Una fuente |
| **HMS *Serpent*** | 10 de noviembre de 1890, de noche | Punta do Boi, Camariñas | Crucero torpedero británico rumbo a Sierra Leona. **Tres supervivientes**: Burton, Luxon y Gould | Confirmado. Víctimas: ver sección 10 |
| ***Cason*** | 5 de diciembre de 1987 | Punta do Castelo, praia do Rostro | Carguero de bandera panameña con productos químicos. Mueren 23 de sus 31 tripulantes, todos chinos. Las explosiones provocan la huida de miles de vecinos | Confirmado |
| ***Prestige*** | Avería el 13 de noviembre de 2002, hundido el 19 | Frente a Galicia | Llevaba unas 77.000 toneladas de fuel. Muxía fue la zona cero de la marea negra y de los voluntarios | Confirmado |

**HMS *Serpent*, lo que dejó.** El párroco de Xaviña movilizó a los vecinos para recuperar los cuerpos. La Royal Navy
lo agradeció con un reloj de oro para el alcalde, una escopeta para el cura, un barómetro para el pueblo y 30 libras
para quienes ayudaron. Durante años, los barcos británicos que pasaban por allí disparaban salvas. El camposanto está en
43º11'08.6"N 9º10'13.3"O y pertenece a la Ruta Europea de Cementerios. Fuentes:
[AEMET](https://aemetblog.es/2020/12/27/el-naufragio-del-hms-serpent-en-la-costa-da-morte/),
[gl.wikipedia](https://gl.wikipedia.org/wiki/Cemiterio_dos_Ingleses),
[turismo.gal](https://www.turismo.gal/recurso/-/detalle/277440224/cemiterio-dos-ingleses),
[blog de Turismo de Galicia](https://blog.turismo.gal/the-tragedy-of-the-serpent-and-its-legacy-in-camarinas/).

***Cason*.** Se escribe *Cason* y se pronuncia "Casón". Su ancla está en el muelle de Fisterra. Fuentes:
[gl.wikipedia](https://gl.wikipedia.org/wiki/Cason),
[Público](https://www.publico.es/luzes/fisterra-casi-acaba-mundo.html).

***Prestige*.** *A Ferida*, junto al santuario de Muxía, es de Alberto Bañuelos-Fournier: más de 11 m y 400 toneladas
de granito de Porriño partidas en dos, en homenaje a los voluntarios. Inaugurada el 12 de septiembre de 2003.
Fuentes: [gl.wikipedia, Prestige](https://gl.wikipedia.org/wiki/Prestige),
[gl.wikipedia, A Ferida](https://gl.wikipedia.org/wiki/A_Ferida).

**De dónde viene "Costa da Morte".** Hay varias teorías y ninguna cerrada; la más repetida lo atribuye a la prensa
británica tras los naufragios de finales del XIX ([gl.wikipedia](https://gl.wikipedia.org/wiki/Costa_da_Morte), que
registra además 643 naufragios). **Sin confirmar**: contarlo como hipótesis.

### 5.2 Man de Camelle

Manfred Gnädinger nació en Radolfzell (Alemania) el 27 de enero de 1936 y llegó a Camelle en mayo de 1961. Levantó junto
al espigón un jardín de esculturas de piedra y vivió casi con lo puesto. A quien entraba le pedía un euro y un dibujo en
su cuaderno. Murió el 28 de diciembre de 2002, seis semanas después del *Prestige*; la memoria popular dice que de pena,
aunque la muerte fue natural. El temporal del 9 de noviembre de 2010 se llevó buena parte de la obra. Fuente:
[gl.wikipedia](https://gl.wikipedia.org/wiki/Manfred_Gnädinger). Otras fuentes dicen que llegó en 1962. Hay museo en
Camelle; horario **sin confirmar**.

### 5.3 Mar de Fábula

Asociación de Camelle, fundada por Xosé Manuel Barros, que limpia coídos y convierte los residuos en piezas de arte.
Cuentan que empezó con los temporales del invierno de 2014.
Fuentes: [El Independiente](https://www.elindependiente.com/desarrollo-sostenible/2018/08/11/mar-fabula-cinco-anos-cuidando-del-mar/amp/),
[Visit Costa da Morte](https://visitacostadamorte.com/en/diary/coastal-cleanup-at-the-coidos-and-santa-marina-beach-in-camarinas-2025) (limpieza de 2025, B).

### 5.4 Dólmenes y castros

| Lugar | Datos | Fuente |
| --- | --- | --- |
| **Dolmen de Dombate** (etapa 3) | Monumento protegido desde 1978. Uso entre 3800 y 2700 a. C. Cámara y corredor con pinturas en rojo y negro y una fila de veinte idolillos a la entrada. Cubierto desde 2011; a la cámara original no se entra, hay réplica desde 2012. Lo llaman la catedral del megalitismo gallego | [gl.wikipedia](https://gl.wikipedia.org/wiki/Dolmen_de_Dombate), [Deputación da Coruña](https://dacoruna.gal/patrimonio/dolmen-dombate/the-dolmen-of-dombate/) |
| **Castro de Borneiro**, A Cibdá (etapa 3) | Habitado entre los siglos VI a. C. y I d. C. Descubierto en 1924; 36 construcciones excavadas. **Primer castro gallego fechado con carbono 14.** Protegido desde 2011 | [gl.wikipedia](https://gl.wikipedia.org/wiki/Castro_de_Borneiro) |
| **Castro de Castromiñán** (etapa 8) | Castro marítimo al sur de O Rostro. Sin excavación documentada en lo consultado | [gl.wikipedia, Camiño dos Faros](https://gl.wikipedia.org/wiki/Camiño_dos_Faros) |

### 5.5 Leyendas

Presentarlas siempre como leyenda.

| Leyenda | Dónde | Qué cuenta | Fuente |
| --- | --- | --- | --- |
| **A Virxe da Barca** | Muxía | La Virgen llegó en una barca de piedra para animar al apóstol Santiago. Quedaron la barca (pedra de Abalar), la vela (Cadrís) y el timón (Temón). Abalar se movía solo para quien estaba libre de pecado; por debajo de Cadrís se pasa nueve veces contra los males de espalda | [gl.wikipedia](https://gl.wikipedia.org/wiki/Santuario_da_Virxe_da_Barca), [turismo.gal](https://www.turismo.gal/recurso/-/detalle/fi-co-000014/romaria-da-nosa-senora-da-barca) |
| **Orcavella** | Monte do Facho, Fisterra | Vieja que mataba con la mirada, vivió 176 años y se enterró abrazada a un pastor bajo una losa rodeada de serpientes. Primera versión escrita: Julián Íñiguez de Medrano, *Silva curiosa*, 1583 | [gl.wikipedia](https://gl.wikipedia.org/wiki/Orcavella) |
| **San Guillerme** | Monte do Facho | Ermita en ruinas con una cama de piedra a la que acudían parejas que querían tener hijos | [Gronze](https://www.gronze.com/articulos/misterios-san-guillerme-fisterra-23439) |
| **Ara Solis** | Fisterra | Altar romano al sol. No hay restos que lo prueben | Tradición; **sin confirmar** como hecho |
| **Vilaverde** | Laguna de Traba | Pueblo que no quiso oír a Santiago y acabó bajo el agua | [gl.wikipedia](https://gl.wikipedia.org/wiki/Praia_de_Traba) |

El santuario de Muxía ardió por un rayo el **25 de diciembre de 2013** y su restauración terminó en 2015. Un temporal
movió la pedra de Abalar en 1978. La romería se celebra el domingo siguiente al 8 de septiembre (gl.wikipedia) y es
Fiesta de Interés Turístico Nacional.

### 5.6 Percebeiros

Punta Roncudo es el nombre propio del percebe gallego. Festa do Percebe de Corme: la 33.ª edición fue el 19 de julio
de 2025 ([Visit Costa da Morte](https://visitacostadamorte.com/en/diary/xxxiii-roncudo-goose-barnacle-festival-in-corme-2025), B)
y la 34.ª, el 18 de julio de 2026 (una fuente, B). Las cruces blancas junto al faro recuerdan a los que murieron
faenando. Es un trabajo con licencia: nada de coger percebes por el camino.

### 5.7 Encaixe de Camariñas

Encaje de bolillos hecho por las *palilleiras*. La leyenda habla de una náufraga italiana; la hipótesis histórica
apunta a Flandes, y ninguna está probada. La Mostra do Encaixe existe desde 1991, en torno a Semana Santa.
Fuentes: [turismo.gal](https://www.turismo.gal/recurso/-/detalle/fi-co-000003/mostra-do-encaixe-de-palillos-de-camarinas),
[Xunta](https://www.xunta.gal/es/notas-de-prensa/-/nova/023102/xunta-galicia-destaca-mostra-camarinas-como-referente-confluencia-tradicion-futuro) (B).

