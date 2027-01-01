import type { HoveredStations } from "@/components/ridership-map";
import { Separator } from "@/components/ui/separator";
import { MTA_COMPLEX_ID_MAP } from "@/lib/mta-complex";
import { formatTime } from "@/lib/utils";
import type { Alert } from "../../shared/day-summary.ts";

export function StationTooltip({
  hovered: { x, y, stations },
  alerts,
}: {
  hovered: HoveredStations;
  alerts: Alert[];
}) {
  // A grid cell is 30 meters wide, so it holds a single station.
  const name = MTA_COMPLEX_ID_MAP[stations[0]!.complexId]?.stop_name;
  const lines = [...new Set(stations.flatMap((s) => s.lines))];
  const ridership = stations.reduce((sum, s) => sum + s.affectedRidership, 0);
  const alertIds = new Set(stations.flatMap((s) => s.alertIds));
  const stationAlerts = alerts.filter((alert) => alertIds.has(alert.alertId));

  return (
    <div
      className="convex min-w-xs absolute z-10 max-w-sm rounded-md bg-background p-2 px-3 shadow-md"
      style={{ left: x, top: y }}
    >
      <h2 className="font-serif text-2xl" style={{ fontStretch: "condensed" }}>
        {name}
      </h2>
      <div className="flex justify-between gap-4">
        <div>Lines</div>
        <div>{lines.join(", ")}</div>
      </div>
      <div className="flex justify-between gap-4">
        <div>Affected Riders</div>
        <div>{ridership}</div>
      </div>

      <Separator className="my-2" />
      <h3
        className="flex justify-between font-serif text-xl"
        style={{ fontStretch: "condensed" }}
      >
        <div>Alerts</div>
        <div>({stationAlerts.length})</div>
      </h3>
      <ul className="concave flex max-h-48 flex-col gap-y-1 overflow-y-auto rounded-md bg-foreground p-2 text-background">
        {stationAlerts.map((alert) => (
          <li key={alert.alertId} className="flex flex-col">
            <div className="flex justify-between gap-x-2">
              <span className="font-semibold">#{alert.alertId}</span>
              <span className="text-muted-foreground">
                {formatTime(alert.timestamp)}
              </span>
            </div>
            <div>{alert.statusLabel}</div>
            {alert.description && (
              <div className="text-sm">{alert.description}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
