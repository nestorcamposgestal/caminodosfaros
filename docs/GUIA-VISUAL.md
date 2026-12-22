# Guía visual de O Camiño dos Faros

La guía completa y viva está en la propia web, en `/marca/`, y usa los mismos componentes que el resto.
Este documento dice dónde se cambia cada cosa.

**Idea:** grabado, granito y luz. Si un elemento se podría tallar en madera, encaja; si necesita un
degradado, una sombra difusa o un cristal translúcido, no.

| Qué | Dónde |
| --- | --- |
| Colores, tamaños de letra, espacios y canto tallado | `src/styles/global.css` (`:root`) |
| Trazo de gubia, mar, roca, torres | `src/ilustracion/gubia.mjs` |
| Los ocho faros y sus sellos | `src/ilustracion/faros.mjs` |
| El trasno | `src/ilustracion/trasno.mjs` |
| Panorama de portada (apaisado y vertical) | `src/ilustracion/panorama.mjs` |
| Emblema | `src/ilustracion/logo.mjs` |
| Iconos | `src/components/Icono.astro` |

La mascota oficial, Traski, no se usa ni se imita: pertenece a sus autores. El trasno de esta web es otro.
