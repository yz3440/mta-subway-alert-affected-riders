import {
  addDays,
  type AffectedStation,
  type Alert,
  type DaySummary,
} from "../shared/day-summary.ts";

export interface Station {
  complexId: number;
  latitude: number;
  longitude: number;
  lines: string[];
}

export interface DailyRidership {
  date: string;
  complexId: number;
  /** Riders entering in each hour of the day, null where MTA has no record. */
  hourly: (number | null)[];
}

export interface AlertWithLines extends Alert {
  affectedLines: string[];
}

const ALERT_WINDOW_MINUTES = 30;

/**
 * Estimate the riders affected by alerts on one day.
 *
 * Everyone recorded in an hour is assumed to enter at the start of it, and is
 * affected if an alert for any line at their station was posted within 30
 * minutes of that moment.
 *
 * A day runs from midnight to midnight inclusive, so the hour starting at the
 * following midnight counts towards it.
 */
export function summarizeDay(
  date: string,
  stations: Station[],
  ridership: DailyRidership[],
  alerts: AlertWithLines[],
): DaySummary {
  const nextDate = addDays(date, 1);
  const alertsByHour = groupAlertsByHour(date, alerts);
  const stationsById = new Map(stations.map((s) => [s.complexId, s]));

  let totalRidership = 0;
  const affected = new Map<
    number,
    { station: Station; ridership: number; alertIds: Set<number> }
  >();

  const countHour = (complexId: number, hour: number, riders: number) => {
    totalRidership += riders;

    const station = stationsById.get(complexId);
    if (!station) return;
    const relevantAlerts = (alertsByHour.get(hour) ?? []).filter((alert) =>
      alert.affectedLines.some((line) => station.lines.includes(line)),
    );
    if (relevantAlerts.length === 0) return;

    let entry = affected.get(complexId);
    if (!entry) {
      entry = { station, ridership: 0, alertIds: new Set() };
      affected.set(complexId, entry);
    }
    entry.ridership += riders;
    for (const alert of relevantAlerts) entry.alertIds.add(alert.alertId);
  };

  for (const { date: rowDate, complexId, hourly } of ridership) {
    if (rowDate === date) {
      hourly.forEach((riders, hour) => {
        if (riders !== null) countHour(complexId, hour, riders);
      });
    } else if (rowDate === nextDate) {
      const riders = hourly[0];
      if (riders != null) countHour(complexId, 24, riders);
    }
  }

  return {
    date,
    totalRidership,
    alerts: alerts.map(
      ({ alertId, timestamp, statusLabel, description }): Alert => ({
        alertId,
        timestamp,
        statusLabel,
        description,
      }),
    ),
    affectedStations: [...affected.values()].map(
      ({ station, ridership, alertIds }): AffectedStation => ({
        ...station,
        affectedRidership: ridership,
        alertIds: [...alertIds],
      }),
    ),
  };
}

/** Index alerts by each hour (0-24) that starts within the alert window. */
function groupAlertsByHour(date: string, alerts: AlertWithLines[]) {
  const dayStart = Date.parse(date);
  const byHour = new Map<number, AlertWithLines[]>();

  for (const alert of alerts) {
    const minute =
      (Date.parse(alert.timestamp.replace(" ", "T") + "Z") - dayStart) / 60_000;
    const first = Math.ceil((minute - ALERT_WINDOW_MINUTES) / 60);
    const last = Math.floor((minute + ALERT_WINDOW_MINUTES) / 60);
    for (let hour = first; hour <= last; hour++) {
      const hourAlerts = byHour.get(hour);
      if (hourAlerts) hourAlerts.push(alert);
      else byHour.set(hour, [alert]);
    }
  }

  return byHour;
}
