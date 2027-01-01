import type { ReactNode } from "react";

import { Separator } from "@/components/ui/separator";
import { formatDate, formatWeekday } from "@/lib/utils";
import type { DaySummary } from "../../shared/day-summary.ts";

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-x-1">
      <dt>{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}

export function InfoPanel({
  date,
  summary,
  isError,
  showMethodology,
}: {
  date: string;
  summary: DaySummary | undefined;
  isError: boolean;
  showMethodology: boolean;
}) {
  const affectedRidership = summary?.affectedStations.reduce(
    (sum, station) => sum + station.affectedRidership,
    0,
  );
  const affectedRatio =
    summary && affectedRidership
      ? `${((affectedRidership / summary.totalRidership) * 100).toFixed(2)}%`
      : "";

  return (
    <div className="convex fixed left-0 top-0 z-10 m-4 w-80 rounded-lg bg-background bg-opacity-50 p-4 text-white">
      <h1 className="font-serif text-2xl" style={{ fontStretch: "condensed" }}>
        MTA Subway Alert Affected Riders
      </h1>
      <Separator className="my-2" />
      <dl className="flex flex-col">
        <Stat label="Date">{formatDate(date)}</Stat>
        <Stat label="Weekday">{formatWeekday(date)}</Stat>
        <Stat label="Total Riders">{summary?.totalRidership}</Stat>
        <Separator className="my-2" />
        <Stat label="Alerts">{summary?.alerts.length}</Stat>
        <Stat label="Affected Riders">{affectedRidership}</Stat>
        <Stat label="Affected Ratio">{affectedRatio}</Stat>
      </dl>
      {isError && (
        <p role="alert" className="mt-2 text-sm">
          This day could not be loaded. Reload the page to try again.
        </p>
      )}
      {showMethodology && (
        <>
          <Separator className="my-2" />
          <section>
            <p className="text-xs text-muted-foreground">
              Riders affected is estimated by counting riders at stations with
              disrupted lines within 30 minutes of any relevant alert.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              The actual number of riders affected is lower because not all
              stops along a disrupted line are necessarily affected.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
