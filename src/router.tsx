import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

/**
 * Routeur TanStack Start.
 *
 * L'arbre de routes est genere dans src/routeTree.gen.ts a partir des fichiers
 * de src/routes/ (une route par page, `createFileRoute`).
 */
export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent",
  });
}
