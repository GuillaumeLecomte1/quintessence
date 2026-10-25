import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";

import { NavBar, Footer } from "../components/layout";
import { SITE } from "../seo/site";
import "../index.css";

/**
 * Route racine TanStack Start.
 *
 * Elle rend le document HTML complet : c'est elle qui remplace le fichier
 * index.html de la Vite SPA (qui n'est plus le point d'entree du client).
 *
 * Les balises globales (charset, viewport, favicon, polices, Open Graph
 * générique) sont declarees ici via `head`. Les balises propres a chaque page
 * (titre, description, canonical, Open Graph, Twitter Card, JSON-LD) sont
 * declarees dans chaque route, a partir de src/seo/routes.json.
 */
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { name: "robots", content: "index, follow" },
      { name: "theme-color", content: "#0f7285ff" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: SITE.locale },
      { property: "og:site_name", content: SITE.name },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600&family=Noto+Serif:ital,wght@0,400;0,500;1,400&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap",
      },
      // Description de la ressource pour les agents IA (Agentic Resource Discovery).
      { rel: "ard", href: "/.well-known/ard.json" },
      // Catalogue de competences expose aux agents IA.
      { rel: "alternate", type: "application/agent-skills+md", href: "/llms.txt" },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        <NavBar />
        <main>
          <Outlet />
        </main>
        <Footer />
        <Scripts />
      </body>
    </html>
  );
}
