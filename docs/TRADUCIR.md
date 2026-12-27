# Cómo se traduce la web

El español es el original. Los demás idiomas son gallego (`gl`), inglés (`en`), alemán (`de`) e italiano (`it`).
Los datos (kilómetros, coordenadas, dificultad, fuentes, enlaces) viven **solo** en la ficha española; la traducción
lleva nada más que los textos. Si falta una traducción, sale el texto español.

## Dónde va cada cosa

`xx` es el código del idioma. Los nombres de fichero no se traducen.

| Original | Traducción | Campos |
| --- | --- | --- |
| `src/content/etapas/etapa-N.md` | `src/content/xx/etapas/etapa-N.md` | `lema`, `resumen`, `division`, `avisos` (lista de textos), `tramos` (lista de `desde`, `hasta`, `texto`), `puntos` (lista de nombres), y el cuerpo |
| `src/content/lugares/*.md` | `src/content/xx/lugares/*.md` | `nombre`, `resumen`, `autor` (solo si la ficha tiene `faro.autor`), y el cuerpo |
| `src/content/historias/*.md` | `src/content/xx/historias/*.md` | `titulo`, `entradilla`, `epoca`, y el cuerpo |
| `src/content/guia/*.md` | `src/content/xx/guia/*.md` | `titulo`, `resumen`, `galeria` (lista de nombres, solo si el original la tiene), y el cuerpo |
| `src/data/fotos.json` | `src/i18n/xx/fotos.json` | por cada foto, `alt` y, si la tiene, `nota` |
| `src/i18n/es/textos.json` | `src/i18n/xx/textos.json` | todas las claves, con los mismos `{huecos}` y las mismas marcas `<1>…</1>` y `<b>` |

Las listas llevan **los mismos elementos y en el mismo orden** que el original. Así queda una etapa:

```yaml
---
lema: "…"
resumen: "…"
division: "…"
avisos:
  - "texto del primer aviso"
  - "texto del segundo"
tramos:
  - desde: "Porto de Malpica"
    hasta: "San Adrián"
    texto: "…"
puntos:
  - "Porto de Malpica (km 0)"
  - "Paseo do Caldeirón"
---

## Primer apartado

…
```

`division` se lee detrás de «Pártela en…»: empieza por el nombre del lugar y su kilómetro.

Todos los valores entre comillas dobles rectas; dentro, comillas tipográficas del idioma. Máximos: `lema` 110 caracteres,
`resumen` de etapa 400, `resumen` de lugar o guía 330, `entradilla` 380.

El cuerpo conserva la estructura: mismos apartados, párrafos, listas, tablas, negritas y enlaces, en el mismo orden.
Los tres enlaces internos de la guía cambian así:

| | `../servicios/` | `../mapa/` |
| --- | --- | --- |
| gl | `../servizos/` | `../mapa/` |
| en | `../services/` | `../map/` |
| de | `../versorgung/` | `../karte/` |
| it | `../servizi/` | `../mappa/` |

## La voz

Quien escribe ha hecho la etapa. Cuenta lo que hay, avisa de lo que duele y se ríe un poco: frases cortas, humor seco,
cariño por el sitio y nada de folleto turístico. Se tutea (`ti`, `you`, `du`, `tu`).

- **Se traduce la intención, no las palabras.** Una frase hecha se cambia por otra que diga lo mismo en ese idioma. Tiene
  que sonar escrito en él, no traducido. Si un chiste no funciona, mejor una frase llana que uno explicado.
- **Ni un dato de más ni de menos.** No se añaden explicaciones que no estén, salvo la glosa breve de una palabra gallega
  la primera vez que sale en una ficha, entre paréntesis.
- **Los avisos de seguridad se traducen al pie de la letra en lo que obligan o prohíben.** Marea alta y baja, izquierda y
  derecha, «no cruces», «de día», horas y distancias. Aquí un matiz perdido puede hacer daño.
- Los números que van en cifra siguen en cifra, y los que van en letra, en letra. Los siglos se escriben como en cada
  idioma (17th century, 17. Jahrhundert, XVII secolo, século XVII).
- Metros y kilómetros siempre. Horas de 24 h (10:00).
- Apóstrofo curvo (’). Sin rayas largas (—). Sin mayúsculas en cada palabra de los títulos.
- «Puentes», en el sentido de días festivos, son fines de semana largos.

### Topónimos

En gallego siempre y tal como están en el original: Praia de Traba, Cabo Vilán, Monte Branco, Illas Sisargas, Fisterra,
Muxía, Laxe, A Coruña. No se traducen ni se castellanizan. Nunca Finisterre ni Mugía. Lo que sí se traduce es la palabra
común que los acompaña («Vado do rego do Esteiro», «Bares de Barizo», «Illas Sisargas, enfrente», «a 150 m») y los
nombres genéricos en minúscula («la playa de Traba» → *the beach at Traba*).

Cuando un sitio aparece escrito de varias maneras por ahí, aquí va siempre igual: Mar de Fóra (con acento), San Adrián,
Santo Estevo, Penas do Rubio. Los barcos, en cursiva y con su nombre real: *Serpent*, *Cason*, *Prestige*. En gallego, «en
fronte» en dos palabras, como el diccionario de la Academia.

Estos nombres de ficha cambian en cada idioma; **los demás se dejan igual**:

| Original | gl | en | de | it |
| --- | --- | --- | --- | --- |
| Faro das Illas Sisargas | = | Illas Sisargas Lighthouse | Leuchtturm Illas Sisargas | Faro delle Illas Sisargas |
| Faro de Punta Nariga | = | Punta Nariga Lighthouse | Leuchtturm Punta Nariga | Faro di Punta Nariga |
| Faro Roncudo | = | Roncudo Lighthouse | Leuchtturm Roncudo | Faro Roncudo |
| Faro de Laxe | = | Laxe Lighthouse | Leuchtturm Laxe | Faro di Laxe |
| Faro Vilán | = | Vilán Lighthouse | Leuchtturm Vilán | Faro Vilán |
| Faro de Muxía | = | Muxía Lighthouse | Leuchtturm Muxía | Faro di Muxía |
| Faro Touriñán | = | Touriñán Lighthouse | Leuchtturm Touriñán | Faro Touriñán |
| Faro de Fisterra | = | Fisterra Lighthouse | Leuchtturm Fisterra | Faro di Fisterra |
| Duna de Monte Branco | = | Monte Branco dune | Düne von Monte Branco | Duna di Monte Branco |
| Estuario do Anllóns | Esteiro do Anllóns | Anllóns estuary | Anllóns-Mündung | Estuario dell’Anllóns |
| Rocas de Santa Mariña | Rochas de Santa Mariña | Santa Mariña rocks | Felsen von Santa Mariña | Rocce di Santa Mariña |

### Comillas y números

| | gl | en | de | it |
| --- | --- | --- | --- | --- |
| Comillas | «…» | “…” | „…“ | «…» |
| Decimales y miles | 10,2 · 5.000 | 10.2 · 5,000 | 10,2 · 5.000 | 10,2 · 5.000 |

## Glosario

| es | gl | en | de | it |
| --- | --- | --- | --- | --- |
| O Camiño dos Faros | = | = | = | = |
| el Camiño (esta ruta) | o Camiño | the Camiño | der Camiño | il Camiño |
| Camino de Santiago | Camiño de Santiago | Camino de Santiago | Jakobsweg | Cammino di Santiago |
| etapa · tramo | etapa · tramo | stage · section | Etappe · Abschnitt | tappa · tratto |
| trasno, trasnos | trasno, trasnos | trasno, trasnos | Trasno, Trasnos | trasno, trasnos |
| a ritmo trasno | a ritmo trasno | at trasno pace | im Trasno-Tempo | a passo di trasno |
| faro · farera | faro · fareira | lighthouse · lighthouse keeper | Leuchtturm · Leuchtturmwärterin | faro · guardiana del faro |
| destello · linterna del faro | lampexo · lanterna | flash · lantern | Blitz · Laterne | lampo · lanterna |
| acantilado, cantil | cantil | cliff | Steilküste, Klippe | scogliera |
| sendero · pista · arcén | sendeiro · pista · beiravía | path · track · verge | Pfad · Feldweg · Seitenstreifen | sentiero · sterrata · banchina |
| vado · vadear | vao · vadear | ford · wade across | Furt · durchwaten | guado · guadare |
| marea baja, bajamar | marea baixa, baixamar | low tide | Ebbe; *Niedrigwasser* solo con horas («eine Stunde vor Niedrigwasser») | bassa marea |
| marea alta, pleamar | marea alta, preamar | high tide | Flut. Nunca *Hochwasser* al hablar de cruzar un río: se lee como riada | alta marea |
| mareas vivas · tabla de mareas | mareas vivas · táboa de mareas | spring tides · tide table | Springtiden · Gezeitentabelle | maree vive · tavola delle maree |
| coído | coído | coído (pebble beach) | Coído (Kiesstrand) | coído (spiaggia di ciottoli) |
| toxo · monte bajo | toxo · monte baixo | gorse · scrub | Stechginster · Buschwerk | ginestrone · macchia bassa |
| percebe · percebeiro | percebe · percebeiro | goose barnacle · percebeiro (barnacle gatherer) | Entenmuschel · Percebeiro (Entenmuschelsammler) | percebe (lepade) · percebeiro (raccoglitore di percebes) |
| hórreo · cruceiro | hórreo · cruceiro | hórreo (raised granary) · cruceiro (stone cross) | Hórreo (Kornspeicher) · Cruceiro (Steinkreuz) | hórreo (granaio) · cruceiro (croce di pietra) |
| castro | castro | castro (Iron Age hillfort) | Castro (eisenzeitliche Wallsiedlung) | castro (villaggio fortificato dell’età del ferro) |
| dolmen · mámoa | dolmen · mámoa | dolmen · mámoa (burial mound) | Dolmen · Mámoa (Grabhügel) | dolmen · mámoa (tumulo) |
| concello · Xunta | concello · Xunta | municipality · Xunta (the Galician government) | Gemeinde · Xunta (die galicische Regierung) | comune · Xunta (il governo galiziano) |
| ruta no homologada | ruta non homologada | not an officially approved trail | kein offiziell anerkannter Wanderweg | percorso non omologato |
| espacio protegido · desvío | espazo protexido · desvío | protected area · detour | Schutzgebiet · Umleitung | area protetta · deviazione |
| píllara das dunas | píllara das dunas | Kentish plover (píllara das dunas) | Seeregenpfeifer (píllara das dunas) | fratino (píllara das dunas) |
| camariña | camariña | camariña (*Corema album*) | Camariña (*Corema album*) | camariña (*Corema album*) |
| encaje, encaixe · palilleira | encaixe · palilleira | bobbin lace · palilleira (lacemaker) | Klöppelspitze · Palilleira (Klöpplerin) | merletto a tombolo · palilleira (merlettaia) |
| cobertura (móvil) | cobertura | signal | Empfang | campo |
| track (GPX) | track | GPX track | GPX-Track | traccia GPX |
| albergue · hostal, pensión · casa rural | albergue · hostal, pensión · casa rural | hostel · guesthouse · rural guesthouse | Herberge · Pension · Landhaus | ostello · pensione · casa rurale |
| cajero · centro de salud | caixeiro · centro de saúde | cash machine · health centre | Geldautomat · Gesundheitszentrum | bancomat · centro di salute |
| web oficial | web oficial | official website | offizielle Website | sito ufficiale |

### Nombres de las secciones

| es | gl | en | de | it |
| --- | --- | --- | --- | --- |
| Un paisaje en cada paso | Unha paisaxe en cada paso | A new view with every step | Jeder Schritt eine Landschaft | Un paesaggio a ogni passo |
| Etapas | Etapas | Stages | Etappen | Tappe |
| Mapa 3D | Mapa 3D | 3D map | 3D-Karte | Mappa 3D |
| Faros | Faros | Lighthouses | Leuchttürme | Fari |
| Lugares | Lugares | Places | Orte | Luoghi |
| Historias | Historias | Stories | Geschichten | Storie |
| Preparar · Preparar el camino | Preparar · Preparar o camiño | Prepare · Prepare for the walk | Vorbereitung · Den Weg vorbereiten | Preparare · Preparare il cammino |
| Servicios | Servizos | Services | Versorgung | Servizi |
| Dormir, comer y comprar | Durmir, comer e mercar | Sleep, eat and shop | Schlafen, essen, einkaufen | Dormire, mangiare e fare la spesa |
| Naturaleza | Natureza | Nature | Natur | Natura |
| Os Trasnos | = | = | = | = |

## Notas por idioma

- **Gallego.** Normativo (RAG), vivo y con retranca, no español con terminaciones cambiadas: *ata*, *porén*, *cando*, *onde*,
  *máis*, *tamén*, *preto*, *lonxe*, *beira*, *hai*. Atención a la colocación de los pronombres (*descálzaste*, *non te
  descalces*).
- **Inglés.** Británico y natural, con contracciones. *Hike* y *walk*, no *trek*.
- **Alemán.** *Du* en minúscula, frases cortas, compuestos razonables: mejor «Tabelle der Gezeiten» que una palabra de
  treinta letras en un título. Los topónimos llevan artículo según el sentido: *die Praia de Traba*, *der Monte Branco*,
  *das Cabo Vilán* (am Cabo Vilán), *die Punta Nariga*.
- **Italiano.** *Tu*, seco y con ironía. *La Praia de Traba*, *il Cabo Vilán*, *la Punta Nariga*.

## Comprobar

```bash
node scripts/traducciones.mjs en            # todo un idioma
node scripts/traducciones.mjs de etapas     # solo una parte: etapas, lugares, historias, guia, fotos o textos
```

Compara cada traducción con su original: ficheros que faltan, listas de distinta longitud, apartados, enlaces, cifras que
no coinciden y restos de español. Las líneas con `error` hay que corregirlas; las de `aviso` hay que mirarlas.
