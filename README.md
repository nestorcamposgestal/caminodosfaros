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

## Dónde está cada cosa

| Carpeta | Contenido |
| --- | --- |
| `src/content/etapas` | Las ocho etapas: avisos, tramos y puntos kilométricos |
| `src/content/lugares` | Faros, playas, miradores, aldeas… |
| `src/content/historias` | Relatos de la costa |
| `src/content/guia` | Preparar el camino, naturaleza y Os Trasnos |
| `src/ilustracion` | Generadores de los dibujos en SVG |
| `src/assets/fotos` y `src/data/fotos.json` | Fotos de licencia libre, con autoría y licencia |
| `datos` | Traza de OpenStreetMap con altitudes |
| `docs` | Normas de contenido, guía visual e investigación |

Cómo se escribe está en [`docs/CONTENIDO.md`](docs/CONTENIDO.md). La guía de marca vive en la propia web, en `/marca/`, y se resume en [`docs/GUIA-VISUAL.md`](docs/GUIA-VISUAL.md).

## Publicar en GitHub Pages

1. En **Settings → Pages**, elige **GitHub Actions** como origen.
2. Cada cambio en `main` publica la web (`.github/workflows/deploy.yml`).

La web sale con `noindex`: no aparece en buscadores hasta que los autores del Camiño den el visto bueno. Para activarla, define `PUBLIC_INDEXAR=1` en el paso de compilación.

Con dominio propio, cambia `SITE_URL` y pon `BASE_PATH=/`.

## Licencias

- **Traza:** © colaboradores de OpenStreetMap, ODbL 1.0.
- **Altitudes:** MDT05, CC-BY 4.0 scne.es.
- **Fotos:** cada una con la suya; están en la página de créditos.
- **Tipografías:** Germania One y Atkinson Hyperlegible Next, SIL OFL.

No hay textos, fotos ni ilustraciones de la web oficial. La mascota Traski es de sus autores y no se usa.
