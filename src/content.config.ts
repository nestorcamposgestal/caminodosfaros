import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Identificador de una foto en src/data/fotos.json (sin extensión). */
const foto = z.string().optional();
/** [longitud, latitud] en WGS84. */
const coords = z.tuple([z.number().min(-9.5).max(-8.5), z.number().min(42.7).max(43.5)]);
const fuente = z.object({ titulo: z.string(), url: z.url() });

const etapas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/etapas' }),
  schema: z.object({
    num: z.number().int().min(1).max(8),
    inicio: z.string(),
    fin: z.string(),
    km: z.number(),
    /** Horas andando y horas con paradas, "a ritmo trasno". */
    horasMarcha: z.number(),
    horasTotal: z.number(),
    dificultad: z.number().int().min(0).max(3),
    lema: z.string().max(90),
    resumen: z.string().max(320),
    foto,
    faros: z.array(reference('lugares')).default([]),
    /** Dónde partirla en dos si se quiere hacer más ligera. */
    division: z.string().optional(),
    avisos: z.array(z.object({ tipo: z.enum(['marea', 'acantilado', 'rio', 'luz', 'ambiental', 'agua', 'carretera']), texto: z.string() })).default([]),
    tramos: z.array(z.object({
      id: z.string(),
      desde: z.string(),
      hasta: z.string(),
      km: z.number(),
      dificultad: z.number().int().min(0).max(3),
      peligro: z.number().int().min(0).max(3),
      texto: z.string(),
    })),
    puntos: z.array(z.object({
      nombre: z.string(),
      km: z.number(),
      tipo: z.enum(['inicio', 'fin', 'faro', 'playa', 'acantilado', 'mirador', 'roca', 'rio', 'puerto', 'aldea', 'arqueologia', 'iglesia', 'servicio', 'paso']),
      agua: z.boolean().default(false),
      lugar: reference('lugares').optional(),
    })),
    urlOficial: z.url(),
  }),
});

const lugares = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/lugares' }),
  schema: z.object({
    nombre: z.string(),
    tipo: z.enum(['faro', 'playa', 'acantilado', 'mirador', 'roca', 'rio', 'ave', 'puerto', 'aldea', 'arqueologia']),
    etapa: z.number().int().min(1).max(8),
    concello: z.string(),
    coords: coords.optional(),
    resumen: z.string().max(260),
    foto,
    destacado: z.boolean().default(false),
    faro: z.object({
      anio: z.number().int(),
      autor: z.string().optional(),
      alturaTorre: z.number().optional(),
      planoFocal: z.number().optional(),
      alcanceMillas: z.number().optional(),
      /** Tal como figura en el libro de faros, p. ej. "GpD(2) B 15s". */
      caracteristica: z.string().optional(),
      /** Destellos agrupados dentro del periodo: [2] o [3, 1]. */
      destellos: z.array(z.number().int()).optional(),
      periodo: z.number().optional(),
    }).optional(),
    fuentes: z.array(fuente).default([]),
    urlOficial: z.url().optional(),
  }),
});

const historias = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/historias' }),
  schema: z.object({
    titulo: z.string(),
    entradilla: z.string().max(300),
    etapa: z.number().int().min(1).max(8),
    epoca: z.string(),
    orden: z.number().int(),
    coords: coords.optional(),
    foto,
    lugar: reference('lugares').optional(),
    fuentes: z.array(fuente).min(1),
    urlOficial: z.url().optional(),
  }),
});

const guia = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/guia' }),
  schema: z.object({
    titulo: z.string(),
    seccion: z.enum(['preparar', 'naturaleza', 'trasnos']),
    orden: z.number().int(),
    resumen: z.string().max(260),
    foto,
    /** Especies o detalles que acompañan al texto, con su nombre. */
    galeria: z.array(z.object({ foto: z.string(), nombre: z.string() })).default([]),
    fuentes: z.array(fuente).default([]),
    urlOficial: z.url().optional(),
  }),
});

/* Traducciones: solo los textos. Los datos se quedan en la ficha española y src/lib/contenido.ts junta las dos. */
const t = z.string().min(1);
const traducidas = <S extends z.ZodRawShape>(tipo: string, schema: S) => defineCollection({ loader: glob({ pattern: `{gl,en,de,it}/${tipo}/*.md`, base: './src/content' }), schema: z.object(schema) });
const etapasT = traducidas('etapas', { lema: t, resumen: t, division: t.optional(), avisos: z.array(t).default([]), tramos: z.array(z.object({ desde: t, hasta: t, texto: t })), puntos: z.array(t) });
const lugaresT = traducidas('lugares', { nombre: t, resumen: t, autor: t.optional() });
const historiasT = traducidas('historias', { titulo: t, entradilla: t, epoca: t });
const guiaT = traducidas('guia', { titulo: t, resumen: t, galeria: z.array(t).default([]) });

export const collections = { etapas, lugares, historias, guia, etapasT, lugaresT, historiasT, guiaT };
