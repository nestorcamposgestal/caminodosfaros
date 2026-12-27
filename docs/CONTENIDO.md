# Cómo se escribe el contenido

La web oficial (www.caminodosfaros.com) no permite reproducir su material sin consentimiento
escrito. Hasta tenerlo, esta versión se rige por estas reglas:

1. **Los datos se conservan, la redacción es nueva.** Kilómetros, horas, orden de los puntos,
   fechas y nombres pueden usarse; las frases no. Nada de párrafos parafraseados uno a uno.
2. **Voz trasna**: primera persona del plural solo cuando hable la web, tuteo, humor seco, cariño por
   el sitio, nada de folleto turístico. Topónimos en gallego (Fisterra, Muxía, Laxe).
   Expresiones gallegas sueltas, sin traducirlas todas.
3. **Lo que puede hacer daño va claro y pronto**: mareas, acantilados, ríos que se vadean,
   terminar de día. La ruta no está homologada y nadie responde de su mantenimiento.
4. **Nada inventado.** Si un dato no tiene fuente, no aparece. Las citas textuales, cortas y
   atribuidas.
5. **Fotos** solo de licencia libre y con autoría en `src/data/fotos.json`.
6. Cada ficha enlaza a su página en la web oficial con `urlOficial`.

El español es el original; las otras lenguas salen de él y siguen `docs/TRADUCIR.md`.

Los esquemas de cada tipo de ficha están en `src/content.config.ts`; `npm run check` y
`npm run build` fallan si una ficha no los cumple.

## Identificadores compartidos

Los ficheros de `src/content/lugares/` usan exactamente estos nombres. Las etapas y las historias
solo pueden referenciar identificadores de esta lista.

| Tipo | Identificadores |
| --- | --- |
| faro | `faro-sisargas` `faro-punta-nariga` `faro-roncudo` `faro-laxe` `faro-vilan` `faro-muxia` `faro-tourinan` `faro-fisterra` |
| playa | `praia-de-seaia` `praia-de-beo` `praia-de-seiruga` `praia-de-barizo` `praia-de-ninons` `praia-de-balares` `praia-de-laxe` `praia-dos-cristais` `praia-de-soesto` `praia-de-traba` `praia-de-lobeiras` `praia-do-trece` `praia-de-reira` `praia-do-lago` `praia-de-nemina` `praia-do-rostro` `praia-de-mar-de-fora` |
| acantilado | `costa-da-tremosa` `costa-de-nariga` `ribeira-de-viseo` `punta-do-rostro` |
| mirador | `cabo-san-adrian` `monte-da-facha` `monte-branco` `castelo-de-lourido` `duna-de-monte-branco` `virxe-do-monte` `monte-corpino` `punta-buitra` `cabo-da-nave` `monte-do-facho` |
| roca | `monte-nariga` `penas-de-traba` `rocas-de-santa-marina` |
| rio | `estuario-do-anllons` `senda-do-anllons` `rego-dos-muinos` `ponte-do-porto` `cereixo` `os-muinos` `ria-de-lires` |
| ave | `enseada-da-basa` `lagoa-de-traba` |
| puerto | `malpica` `corme` `laxe` `camelle` `arou` `santa-marina` `camarinas` `muxia` `fisterra` |
| aldea | `aldea-do-roncudo` `canduas` `merexo` `lires` |
| arqueologia | `castro-de-borneiro` `dolmen-de-dombate` `castro-de-castrominan` |

Historias (`src/content/historias/`): `os-trasnos-de-aqui` `percebeiros` `dombate` `camarina`
`prestige` `cemiterio-dos-ingleses` `man-de-camelle` `farera-de-vilan` `encaixe` `mar-de-fabula`
`virxe-da-barca` `orcavella` `ara-solis`.
Una historia sin fuentes suficientes se omite y se avisa.
