# O Camiño dos Faros

Web de la ruta costera a pie de Malpica a Fisterra, por la Costa da Morte: ocho etapas, ocho faros y unos 200 km.

> Propuesta de rediseño independiente. No es la web oficial ([caminodosfaros.com](https://www.caminodosfaros.com/)) ni habla en nombre de sus autores.

## Arrancar en local

Hace falta Node 22.12 o superior.

```bash
npm ci
npm run dev
```

| Orden | Para qué |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run check` | Tipos y esquemas del contenido |
| `npm run build` | Genera la web en `dist/` |
| `npm run preview` | Sirve `dist/` tal como se publicará |
| `npm run traducciones en` | Compara un idioma (`gl`, `en`, `de`, `it`) con el original español |

## Dónde está cada cosa

| Carpeta | Contenido |
| --- | --- |
| `src/content/etapas` | Las ocho etapas: avisos, tramos y puntos kilométricos |
| `src/content/lugares` | Faros, playas, miradores, aldeas… |
| `src/content/historias` | Relatos de la costa |
| `src/content/guia` | Preparar el camino, naturaleza y Os Trasnos |
| `src/content/{gl,en,de,it}` | Las mismas fichas traducidas: solo los textos |
| `src/i18n` | Idiomas, direcciones y textos de botones, menús y páginas |
| `src/ilustracion` | Generadores de los dibujos en SVG |
| `src/assets/fotos` y `src/data/fotos.json` | Fotos de licencia libre, con autoría y licencia |
| `src/data/servicios.json` | Dónde dormir, comer y comprar. Lo genera `scripts/servicios.py` |
| `src/data/taxis.json` | Taxis y precios por etapa, copiados a mano de la lista oficial |
| `datos` | Traza de OpenStreetMap con altitudes |
| `docs` | Normas de contenido, guía visual e investigación |

Cómo se escribe está en [`docs/CONTENIDO.md`](docs/CONTENIDO.md) y cómo se traduce, en [`docs/TRADUCIR.md`](docs/TRADUCIR.md). La guía de marca vive en la propia web, en `/marca/`, y se resume en [`docs/GUIA-VISUAL.md`](docs/GUIA-VISUAL.md).

## Idiomas

Español, gallego, inglés, alemán e italiano. El español está en la raíz y los demás en `/gl/`, `/en/`, `/de/` y `/it/`.

- Los datos (kilómetros, coordenadas, avisos, fuentes) están solo en la ficha española; cada traducción lleva sus textos.
- Lo que no esté traducido sale en español. Si una lista no tiene los mismos elementos que el original, la compilación falla y dice en qué ficha.
- Al cambiar un texto español hay que cambiarlo en los otros cuatro. `npm run traducciones en` avisa de lo que falta y de las cifras que no cuadran.
- Para añadir un idioma: `src/i18n/idiomas.ts` (código, nombre y direcciones), `src/i18n/xx/`, `src/content/xx/`, los patrones `{gl,en,de,it}` de `src/content.config.ts` y `src/i18n/index.ts`, y `public/og-xx.png`.

## Publicar en GitHub Pages

1. En **Settings → Pages**, elige **GitHub Actions** como origen.
2. Cada cambio en `main` publica la web (`.github/workflows/deploy.yml`).

La web sale con `noindex`: no aparece en buscadores hasta que los autores del Camiño den el visto bueno. Para activarla, define `PUBLIC_INDEXAR=1` en el paso de compilación.

Con dominio propio, cambia `SITE_URL` y pon `BASE_PATH=/`.

## Actualizar los servicios

Los hoteles y los bares abren y cierran. Para volver a bajar los datos, pasa una carpeta vacía para la descarga:

```bash
python3 scripts/servicios.py /tmp/servicios-nuevos
```

Los enlaces a la web oficial (`of` y `solo`) se ponen a mano y el script los conserva. Los textos de cada pueblo están en `src/i18n/es/textos.json`, en `pueblos`.

Los taxis van aparte, en `src/data/taxis.json`. Si cambia la [lista oficial](https://www.caminodosfaros.com/taxis/), corrige ahí el teléfono o el precio y pon la fecha de la consulta en `fecha`: la web la enseña junto a los precios. En `zonas`, `pueblos` dice en qué pueblos de la web sale cada grupo. En `trayectos`, `@id` es un lugar de `src/content/lugares`, y el primero de cada etapa es siempre la vuelta al inicio.

## Licencias

- **Traza:** © colaboradores de OpenStreetMap, ODbL 1.0.
- **Altitudes:** MDT05, CC-BY 4.0 scne.es.
- **Fotos:** cada una con la suya; están en la página de créditos.
- **Servicios:** OpenStreetMap, ODbL 1.0, y Turismo de Galicia, CC BY-SA 4.0. El campo `f` dice de dónde sale cada uno (`O`, `T` o ambos).
- **Taxis:** nombres, teléfonos y precios de la lista de la web oficial, enlazada en cada tabla.
- **Tipografías:** Germania One y Atkinson Hyperlegible Next, SIL OFL.

No hay textos, fotos ni ilustraciones de la web oficial. La mascota Traski es de sus autores y no se usa.
