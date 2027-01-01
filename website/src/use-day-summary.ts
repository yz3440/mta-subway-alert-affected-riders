import { useQuery } from "@tanstack/react-query";

import type { DaySummary } from "../shared/day-summary.ts";

export function useDaySummary(date: string) {
  return useQuery({
    queryKey: ["day", date],
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/days/${date}`, { signal });
      if (!response.ok) {
        throw new Error(`Loading ${date} failed with ${response.status}`);
      }
      return (await response.json()) as DaySummary;
    },
  });
}
