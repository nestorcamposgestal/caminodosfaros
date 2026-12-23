# Guía visual de O Camiño dos Faros

La guía completa y viva está en la propia web, en `/marca/`, y usa los mismos componentes que el resto.
Este documento dice dónde se cambia cada cosa.

**Idea:** dibujo tallado, marco limpio. La ilustración tiene que poder tallarse en madera; la interfaz
tiene que entenderse con una mano, al sol y con prisa. Sin sombras difusas, degradados ni cristal translúcido.

**Formas:** esquinas amplias con la inferior izquierda casi recta (`--panel`, `--ficha`), botones y etiquetas
en píldora (`.boton`, `.chip`) y bandas de color separadas del borde de la ventana (`.banda`).
Germania One solo en títulos y números grandes.

| Qué | Dónde |
| --- | --- |
| Colores, letra, espacios, radios, botones y etiquetas | `src/styles/global.css` (`:root`) |
| Trazo de gubia, mar, rayos, olas | `src/ilustracion/gubia.mjs` |
| Los ocho faros, sus sellos y la roca | `src/ilustracion/faros.mjs` |
| El trasno | `src/ilustracion/trasno.mjs` |
| Panorama de portada (apaisado y vertical) | `src/ilustracion/panorama.mjs` |
| Emblema | `src/ilustracion/logo.mjs` |
| Iconos | `src/components/Icono.astro` |

**Movimiento:** corto, uno a la vez y como respuesta a algo que ha hecho la persona. Nada en bucle ni apariciones
al bajar por la página. Se respeta `prefers-reduced-motion`. Las reglas están en `src/styles/global.css`.

**Mapa:** los lugares son discos y los servicios, placas cuadradas en `mar`. De lejos, un cartel por pueblo dice
cuántos hay; de cerca sale cada uno. Encendido va en `lima`; apagado, en `mar-hondo`.

**Faros:** cada uno sale de fotografías del edificio real. Antes de tocar uno, abre su foto y respeta lo que
lo distingue (la lista está en `/marca/`). Las tintas minerales (`ocre`, `gris`…) son solo para los dibujos.

La mascota oficial, Traski, no se usa ni se imita: pertenece a sus autores. El trasno de esta web es otro.
