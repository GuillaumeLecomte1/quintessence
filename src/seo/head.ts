import { SITE } from "./site.js";
import { buildSchemas } from "./jsonld.js";
import routesData from "./routes.json";

/**
 * Source unique des contenus SEO : titres, descriptions, Open Graph, FAQ,
 * services et prix.
 *
 * Elle est consommee par le head natif TanStack Start (via buildRouteHead),
 * ce qui garantit que le HTML pre-rendu et le DOM rendu a l'execution
 * contiennent exactement les memes balises.
 */
export const routes = routesData;

export type RouteKey = keyof typeof routesData;

export type RouteHead = {
  meta: Array<Record<string, unknown>>;
  links: Array<Record<string, unknown>>;
};

/**
 * Descripteurs de balises SEO d'une route, au format attendu par le head natif
 * TanStack Start (`head: () => ({ meta, links })`).
 *
 * - `meta` : title, description, Open Graph, Twitter Card et JSON-LD.
 * - `links` : canonical.
 *
 * Les balises globales (charset, viewport, favicon, polices, og:site_name...)
 * sont declarees dans src/routes/__root.tsx et ne sont donc pas dupliquees ici.
 */
export function buildRouteHead(routeKey: RouteKey): RouteHead {
  const route = routes[routeKey];
  const canonical = `${SITE.origin}${route.path}`;
  const schemas = buildSchemas(routes, routeKey);

  return {
    meta: [
      { title: route.title },
      { name: "description", content: route.description },
      { property: "og:title", content: route.ogTitle },
      { property: "og:description", content: route.ogDescription },
      { property: "og:url", content: canonical },
      { property: "og:image", content: route.ogImage },
      { property: "og:image:alt", content: route.ogTitle },
      { name: "twitter:title", content: route.ogTitle },
      { name: "twitter:description", content: route.ogDescription },
      { name: "twitter:image", content: route.ogImage },
      ...schemas.map((schema) => ({ "script:ld+json": schema })),
    ],
    links: [{ rel: "canonical", href: canonical }],
  };
}
