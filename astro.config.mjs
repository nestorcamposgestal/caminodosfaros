// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages sirve el proyecto en /caminodosfaros/. Con un dominio propio,
// basta con definir SITE_URL y BASE_PATH=/ en el workflow de despliegue.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://nestorcamposgestal.github.io',
  base: process.env.BASE_PATH ?? '/caminodosfaros',
  trailingSlash: 'always',
});
