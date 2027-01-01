import {
  createRootRoute,
  createRoute,
  createRouter,
  stripSearchParams,
} from "@tanstack/react-router";

import { HomePage } from "@/home-page";
import { DEFAULT_SEARCH, parseSearch } from "@/search-params";

const rootRoute = createRootRoute();

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: parseSearch,
  search: { middlewares: [stripSearchParams(DEFAULT_SEARCH)] },
  component: HomePage,
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([homeRoute]),
  defaultNotFoundComponent: () => (
    <main className="flex min-h-screen items-center justify-center">
      Page not found.
    </main>
  ),
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
