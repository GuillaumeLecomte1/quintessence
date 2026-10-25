import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/postcss'
import { fileURLToPath } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Le plugin Start doit preceder le plugin React.
    tanstackStart({
      // Pre-rendu statique de toutes les pages de src/routes : le HTML servi
      // en production contient le contenu, le titre, la description, le
      // canonical et les donnees structurees JSON-LD.
      prerender: {
        enabled: true,
        crawlLinks: true,
        failOnError: true,
        // Les ancres internes (ex. /#chemin-equilibre) sont decouvertes par le
        // crawler : elles ne doivent pas apparaitre dans le sitemap.
        onSuccess: ({ page }) => {
          if (page.path.includes('#')) {
            return { sitemap: { exclude: true } };
          }
          return undefined;
        },
      },
      // Sitemap genere depuis les pages pre-rendues.
      sitemap: {
        enabled: true,
        host: 'https://quintessence-naturopathie.fr',
      },
    }),
    react(),
  ],
  // Base absolue : les fichiers HTML statiques par route doivent resoudre
  // leurs assets vers /assets/... et non /route/assets/...
  base: '/',
  // Tailwind est resolu via un alias explicite : le resoluteur CSS de Vite
  // n'applique la condition "style" qu'a l'environnement client, ce qui
  // echouait a la compilation de l'environnement serveur (SSR).
  resolve: {
    alias: [
      {
        find: /^tailwindcss$/,
        replacement: fileURLToPath(
          new URL('./node_modules/tailwindcss/index.css', import.meta.url),
        ),
      },
    ],
  },
  // PostCSS configure en ligne (et non via postcss.config.js) pour que la
  // compilation Tailwind s'applique aussi a l'environnement serveur (SSR).
  css: {
    postcss: {
      plugins: [tailwindcss()],
    },
  },
})
