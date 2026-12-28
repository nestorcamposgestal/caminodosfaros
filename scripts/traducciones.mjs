// Compara las traducciones con el original español. Uso: node scripts/traducciones.mjs <gl|en|de|it> [etapas|lugares|historias|guia|fotos|textos]
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

const [, , idioma, solo] = process.argv;
if (!['gl', 'en', 'de', 'it'].includes(idioma)) { console.error('Uso: node scripts/traducciones.mjs <gl|en|de|it> [etapas|lugares|historias|guia|fotos|textos]'); process.exit(2); }
let errores = 0, avisos = 0;
const mal = (f, t) => { errores++; console.log(`error  ${f}: ${t}`); }, ojo = (f, t) => { avisos++; console.log(`aviso  ${f}: ${t}`); };
const toca = (x) => !solo || solo === x;

/* ---------- cifras ---------- */
const ROMANOS = { I: 1, V: 5, X: 10, L: 50 };
const romano = (r) => [...r].reduce((a, c, i, l) => a + (ROMANOS[c] < (ROMANOS[l[i + 1]] ?? 0) ? -ROMANOS[c] : ROMANOS[c]), 0);
function cifras(t, l) {
  const [dec, mil] = l === 'en' ? ['.', ','] : [',', '.'];
  return (t.replace(/\+34 |https?:\S+|\]\([^)]*\)|\{\w+\}|<\/?\d>|(?:ODbL|BY(?:-SA)?) \d\.\d/g, ' ').match(/\d+(?:[.,:]\d+)*/g) ?? []).flatMap((n) => {
    if (n.includes(':')) return [n.replace(dec, '.')];
    const s = n.replace(new RegExp(`\\${mil}(?=\\d{3}(?!\\d))`, 'g'), '');
    return s.includes(mil) ? s.split(mil) : [s.replace(dec, '.')];
  });
}
const siglos = (t) => [...t.matchAll(/siglos? ([IVXL]+)(?:(?:,| y| al| a) ([IVXL]+))?|([IVXL]+) (?:milenio|a\. ?C)/g)].flatMap((m) => m.slice(1).filter(Boolean).map((r) => String(romano(r))));
function comparaCifras(f, es, tr) {
  const a = cifras(es, 'es'), b = cifras(tr, idioma), extra = siglos(es);
  const faltan = a.filter((n) => { const i = b.indexOf(n); if (i < 0) return true; b.splice(i, 1); return false; });
  const sobran = b.filter((n) => { const i = extra.indexOf(n); if (i < 0) return true; extra.splice(i, 1); return false; });
  if (faltan.length || sobran.length) ojo(f, `cifras distintas. Faltan: ${faltan.join(' ') || '-'}. Sobran: ${sobran.join(' ') || '-'}`);
}

/* ---------- restos de español ---------- */
const COMUNES = 'el|los|las|muy|hasta|pero|cuando|donde|desde|también|siempre|tiene|puede|hay|más|está|antes|después|porque|aunque|entre|sobre|todo|sin|playa|camino|unos|unas|cada|mejor';
const RESTOS = {
  gl: 'el|los|las|muy|hasta|cuando|donde|también|siempre|tiene|puede|hay|más|después|aunque|playa|playas|camino|una|uno|unas|bien|y|del|al|lejos|cerca|pueblo|calle|noche|hoy|ahora|fuera|viento|puerto|agua|hierba|suelo|cielo|sendero|acantilado|ellos|ella|nosotros',
  en: COMUNES, de: COMUNES, it: COMUNES.replace('|entre', ''),
};
const resto = new RegExp(`(?<![\\p{L}’'])(${RESTOS[idioma]})(?![\\p{L}’'])`, 'giu');
function restos(f, t) {
  const limpio = t.replace(/\+34 |https?:\S+|\]\([^)]*\)|\{\w+\}|\*[^*]+\*|[«“„][^»”“]*[»”“]/g, ' ');
  // Dentro de un nombre propio puede haber artículos («Praia del…»): solo cuentan en minúscula
  const v = [...limpio.matchAll(resto)].map((m) => m[0]).filter((x) => x === x.toLowerCase());
  if (v.length > (idioma === 'gl' ? 0 : 1)) ojo(f, `¿español sin traducir? ${[...new Set(v)].slice(0, 8).join(', ')}`);
  if (/—/.test(t)) ojo(f, 'lleva raya larga (—)');
  if (/\p{L}'\p{L}/u.test(t)) ojo(f, 'lleva apóstrofo recto: aquí van curvos (’)');
}

/* ---------- topónimos ---------- */
const lista = (d) => fs.existsSync(d) ? fs.readdirSync(d).filter((x) => x.endsWith('.md')).sort() : [];
function lee(f) {
  const t = fs.readFileSync(f, 'utf8').replace(/\r/g, ''), m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(t);
  if (!m) throw new Error('sin cabecera ---');
  return { d: parse(m[1]) ?? {}, c: m[2].trim() };
}
const TOPONIMOS = ['Malpica', 'Niñóns', 'Ponteceso', 'Corme', 'Laxe', 'Arou', 'Camelle', 'Camariñas', 'Muxía', 'Nemiña', 'Lires', 'Fisterra', 'Touriñán', 'Vilán', 'Sisargas', 'Nariga', 'Roncudo', 'Barizo', 'Seiruga', 'Beo', 'Traba', 'Trece', 'Reira', 'Rostro', 'Mar de Fóra', 'Monte Branco', 'Anllóns', 'Dombate', 'Borneiro', 'Cereixo', 'Ponte do Porto', 'Os Muíños', 'Moraime', 'Lourido', 'Corpiño', 'Soesto', 'Balarés', 'Santa Mariña', 'Costa da Morte', 'Galicia', 'A Coruña'];
function toponimos(f, es, tr) {
  const n = (t, x) => t.split(x).length - 1, faltan = TOPONIMOS.filter((x) => n(es, x) && !n(tr, x) && !(x === 'Galicia' && /Galici|Galizi|Galiza/.test(tr)));
  if (faltan.length) ojo(f, `no aparece ${faltan.join(', ')}`);
}

/* ---------- estructura del cuerpo ---------- */
const INTERNOS = { gl: { servicios: 'servizos' }, en: { servicios: 'services', mapa: 'map' }, de: { servicios: 'versorgung', mapa: 'karte' }, it: { servicios: 'servizi', mapa: 'mappa' } }[idioma];
const destino = (u) => u.replace(/^\.\.\/(\w+)\//, (_, s) => `../${INTERNOS[s] ?? s}/`);
const bloques = (t) => t.split(/\n{2,}/).flatMap((b) => { const l = b.split('\n'); return /^#+ /.test(l[0]) ? [l[0].match(/^#+/)[0]] : /^([-*]|\d+\.) /.test(l[0]) ? l.filter((x) => /^\s*([-*]|\d+\.) /.test(x)).map(() => '-') : /^\|/.test(l[0]) ? l.map(() => '|') : /^>/.test(l[0]) ? ['>'] : ['p']; });
const enlaces = (t) => [...t.matchAll(/\]\(([^)\s]+)[^)]*\)/g)].map((m) => m[1]);
function cuerpo(f, es, tr) {
  const a = bloques(es).join(' '), b = bloques(tr).join(' ');
  if (a !== b) mal(f, `la estructura no coincide\n         original   ${a}\n         traducción ${b}`);
  const x = enlaces(es).map(destino).join(' '), y = enlaces(tr).join(' ');
  if (x !== y) mal(f, `los enlaces no coinciden\n         original   ${x}\n         traducción ${y}`);
  const n = (t) => (t.match(/\*\*/g) ?? []).length;
  if (n(es) !== n(tr)) ojo(f, `negritas: ${n(es) / 2} en el original y ${n(tr) / 2} aquí`);
  const r = tr.length / es.length;
  if (es.length > 200 && (r < 0.75 || r > 1.4)) ojo(f, `largo sospechoso: ${Math.round(r * 100)} % del original`);
}
const texto = (f, k, v, max) => { if (typeof v !== 'string' || !v.trim()) return mal(f, `falta «${k}»`); if (max && v.length > max) ojo(f, `«${k}» tiene ${v.length} caracteres (máximo ${max})`); };
const claves = (f, d, ok) => { for (const k of Object.keys(d)) if (!ok.includes(k)) mal(f, `sobra la clave «${k}»`); };
const mismas = (f, k, a = [], b) => { if (!a.length && b === undefined) return false; if (!Array.isArray(b) || a.length !== b.length) { mal(f, `«${k}»: ${a.length} en el original y ${Array.isArray(b) ? b.length : 'ninguno'} aquí`); return false; } return true; };

const MIRA = {
  etapas(f, o, t) {
    claves(f, t.d, ['lema', 'resumen', 'division', 'avisos', 'tramos', 'puntos']);
    texto(f, 'lema', t.d.lema, 110); texto(f, 'resumen', t.d.resumen, 400); if (o.d.division) texto(f, 'division', t.d.division);
    if (mismas(f, 'avisos', o.d.avisos, t.d.avisos)) t.d.avisos.forEach((x, i) => { texto(f, `aviso ${i + 1}`, x); comparaCifras(`${f} aviso ${i + 1}`, o.d.avisos[i].texto, String(x)); });
    if (mismas(f, 'tramos', o.d.tramos, t.d.tramos)) t.d.tramos.forEach((x, i) => { for (const k of ['desde', 'hasta', 'texto']) texto(f, `tramo ${i + 1} ${k}`, x?.[k]); comparaCifras(`${f} tramo ${i + 1}`, o.d.tramos[i].texto, String(x?.texto)); });
    if (mismas(f, 'puntos', o.d.puntos, t.d.puntos)) t.d.puntos.forEach((x, i) => { texto(f, `punto ${i + 1}`, x); comparaCifras(`${f} punto ${i + 1}`, o.d.puntos[i].nombre, String(x)); toponimos(`${f} punto ${i + 1}`, o.d.puntos[i].nombre, String(x)); });
    return [['lema', 'resumen', 'division'].map((k) => o.d[k]).join('\n'), ['lema', 'resumen', 'division'].map((k) => t.d[k]).join('\n'), [...(t.d.avisos ?? []), ...(t.d.tramos ?? []).map((x) => x?.texto)].join('\n')];
  },
  lugares(f, o, t) {
    claves(f, t.d, ['nombre', 'resumen', 'autor']);
    texto(f, 'nombre', t.d.nombre, 60); texto(f, 'resumen', t.d.resumen, 330); if (o.d.faro?.autor) texto(f, 'autor', t.d.autor); else if (t.d.autor) mal(f, 'sobra «autor»');
    return [`${o.d.nombre}\n${o.d.resumen}`, `${t.d.nombre}\n${t.d.resumen}`, ''];
  },
  historias(f, o, t) {
    claves(f, t.d, ['titulo', 'entradilla', 'epoca']);
    texto(f, 'titulo', t.d.titulo, 90); texto(f, 'entradilla', t.d.entradilla, 380); texto(f, 'epoca', t.d.epoca);
    return [`${o.d.titulo}\n${o.d.entradilla}\n${o.d.epoca}`, `${t.d.titulo}\n${t.d.entradilla}\n${t.d.epoca}`, ''];
  },
  guia(f, o, t) {
    claves(f, t.d, ['titulo', 'resumen', 'galeria']);
    texto(f, 'titulo', t.d.titulo, 90); texto(f, 'resumen', t.d.resumen, 330); mismas(f, 'galeria', o.d.galeria, t.d.galeria);
    return [`${o.d.titulo}\n${o.d.resumen}`, `${t.d.titulo}\n${t.d.resumen}`, (t.d.galeria ?? []).join('\n')];
  },
};
for (const [tipo, mira] of Object.entries(MIRA)) {
  if (!toca(tipo)) continue;
  const de = `src/content/${tipo}`, a = `src/content/${idioma}/${tipo}`, hay = lista(a);
  for (const n of hay) if (!fs.existsSync(path.join(de, n))) mal(`${a}/${n}`, 'no tiene original');
  let hechas = 0;
  for (const n of lista(de)) {
    const f = `${a}/${n}`;
    if (!hay.includes(n)) { mal(f, 'falta'); continue; }
    try {
      const o = lee(`${de}/${n}`), t = lee(f), [x, y, z] = mira(f, o, t);
      comparaCifras(`${f} (cabecera)`, x, y); comparaCifras(`${f} (cuerpo)`, o.c, t.c); cuerpo(f, o.c, t.c); restos(f, `${y}\n${z}\n${t.c}`); toponimos(f, `${x}\n${o.c}`, `${y}\n${t.c}`); hechas++;
    } catch (e) { mal(f, `no se puede leer: ${String(e.message).split('\n')[0]}`); }
  }
  console.log(`       ${tipo}: ${hechas} de ${lista(de).length}`);
}
if (toca('fotos')) {
  const f = `src/i18n/${idioma}/fotos.json`, o = JSON.parse(fs.readFileSync('src/data/fotos.json', 'utf8'));
  if (!fs.existsSync(f)) mal(f, 'falta');
  else {
    const t = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const k of Object.keys(t)) if (!o[k]) mal(f, `«${k}» no existe`);
    for (const [k, v] of Object.entries(o)) {
      if (!t[k]) { mal(f, `falta «${k}»`); continue; }
      texto(f, `${k}.alt`, t[k].alt, 260); if (!!v.nota !== !!t[k].nota) mal(f, `«${k}»: ${v.nota ? 'falta' : 'sobra'} la nota`);
      comparaCifras(`${f} ${k}`, `${v.alt} ${v.nota ?? ''}`, `${t[k].alt} ${t[k].nota ?? ''}`); restos(`${f} ${k}`, `${t[k].alt} ${t[k].nota ?? ''}`); toponimos(`${f} ${k}`, v.alt, t[k].alt);
    }
    console.log(`       fotos: ${Object.keys(t).length} de ${Object.keys(o).length}`);
  }
}
if (toca('textos') && fs.existsSync('src/i18n/es/textos.json')) {
  const f = `src/i18n/${idioma}/textos.json`, plano = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? plano(v, `${p}${k}.`) : [[p + k, v]]));
  if (!fs.existsSync(f)) mal(f, 'falta');
  else {
    const o = new Map(plano(JSON.parse(fs.readFileSync('src/i18n/es/textos.json', 'utf8')))), t = new Map(plano(JSON.parse(fs.readFileSync(f, 'utf8'))));
    const marcas = (s) => (String(s).match(/\{\w+\}|<\/?\w+>/g) ?? []).sort().join(' ');
    for (const k of t.keys()) if (!o.has(k)) mal(f, `sobra «${k}»`);
    for (const [k, v] of o) {
      if (!t.has(k)) { mal(f, `falta «${k}»`); continue; }
      const x = t.get(k);
      if (typeof x !== 'string' || (v && !x.trim())) { mal(f, `«${k}» está vacío`); continue; }
      if (marcas(v) !== marcas(x)) mal(f, `«${k}»: las marcas no coinciden (${marcas(v) || '-'} / ${marcas(x) || '-'})`);
      comparaCifras(`${f} ${k}`, v, x); restos(`${f} ${k}`, x);
    }
    console.log(`       textos: ${t.size} de ${o.size}`);
  }
}
console.log(errores || avisos ? `${errores} errores y ${avisos} avisos` : 'todo coincide');
process.exit(errores ? 1 : 0);
