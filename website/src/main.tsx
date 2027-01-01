import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";

import { initAnalytics } from "@/analytics";
import { router } from "@/router";
import "maplibre-gl/dist/maplibre-gl.css";
import "@/styles/globals.css";

initAnalytics();

const queryClient = new QueryClient({
  // The datasets are historical, so a loaded day never goes stale.
  defaultOptions: { queries: { staleTime: Infinity } },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
