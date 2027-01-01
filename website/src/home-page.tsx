import { useCallback, useEffect, useRef, useState } from "react";
import type { MapViewState } from "@deck.gl/core";
import { getRouteApi } from "@tanstack/react-router";

import { Credits } from "@/components/credits";
import { DateSlider } from "@/components/date-slider";
import { InfoPanel } from "@/components/info-panel";
import { type HoveredStations, RidershipMap } from "@/components/ridership-map";
import { StationTooltip } from "@/components/station-tooltip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { searchToViewState, viewStateToSearch } from "@/search-params";
import { useDaySummary } from "@/use-day-summary";
import { addDays, MAX_DATE } from "../shared/day-summary.ts";

// Turn on to record a timelapse: adds a play button and a green backdrop.
const RECORD_MODE = false;
const RECORD_INTERVAL_MS = 3000;

const URL_UPDATE_DELAY_MS = 500;

const route = getRouteApi("/");

export function HomePage() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const { date } = search;

  const { data, isLoading, isError } = useDaySummary(date);
  const [hovered, setHovered] = useState<HoveredStations | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const setDate = useCallback(
    (newDate: string) => {
      setHovered(null);
      void navigate({
        search: (previous) => ({ ...previous, date: newDate }),
        replace: true,
      });
    },
    [navigate],
  );

  // The map owns its view state; the URL only seeds it and follows along.
  const [initialViewState] = useState(() => searchToViewState(search));
  const urlUpdateTimer = useRef<number>(undefined);
  const handleViewStateChange = useCallback(
    (viewState: MapViewState) => {
      window.clearTimeout(urlUpdateTimer.current);
      urlUpdateTimer.current = window.setTimeout(() => {
        void navigate({
          search: (previous) => ({
            ...previous,
            ...viewStateToSearch(viewState),
          }),
          replace: true,
        });
      }, URL_UPDATE_DELAY_MS);
    },
    [navigate],
  );
  useEffect(() => () => window.clearTimeout(urlUpdateTimer.current), []);

  useEffect(() => {
    if (!isPlaying || isLoading) return;
    if (date >= MAX_DATE) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(
      () => setDate(addDays(date, 1)),
      RECORD_INTERVAL_MS,
    );
    return () => window.clearTimeout(timer);
  }, [isPlaying, isLoading, date, setDate]);

  return (
    <main
      className={cn(
        "flex min-h-screen flex-col items-center justify-center text-white",
        RECORD_MODE
          ? "bg-green-500"
          : "bg-gradient-to-b from-[#000000] via-[#222222] to-[#000000]",
      )}
    >
      <DateSlider date={date} onDateChange={setDate} />
      <InfoPanel
        date={date}
        summary={data}
        isError={isError}
        showMethodology={!RECORD_MODE}
      />
      <Credits />

      {RECORD_MODE && !isPlaying && (
        <div className="fixed right-0 top-0 z-10 mx-2 my-2 flex flex-col rounded-lg px-4 py-2 pt-3">
          <Button onClick={() => setIsPlaying(true)}>Play</Button>
        </div>
      )}

      <div
        className={cn(
          isLoading && (RECORD_MODE ? "hidden" : "animate-pulse !cursor-wait"),
        )}
      >
        <RidershipMap
          stations={data?.affectedStations}
          initialViewState={initialViewState}
          onViewStateChange={handleViewStateChange}
          onHover={setHovered}
        />
      </div>

      {hovered && data && (
        <StationTooltip hovered={hovered} alerts={data.alerts} />
      )}
    </main>
  );
}
