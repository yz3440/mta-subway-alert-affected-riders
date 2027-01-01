/** First and last day covered by both the alert and the ridership datasets. */
export const MIN_DATE = "2022-02-01";
export const MAX_DATE = "2024-08-30";

const DAY_MS = 24 * 60 * 60 * 1000;

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / DAY_MS;
}

/** Whether a value is a real 'YYYY-MM-DD' date that the datasets cover. */
export function isCoveredDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    addDays(value, 0) === value &&
    value >= MIN_DATE &&
    value <= MAX_DATE
  );
}

export interface Alert {
  alertId: number;
  /** New York local time, 'YYYY-MM-DD HH:MM:SS'. */
  timestamp: string;
  statusLabel: string;
  description: string;
}

/** A station where riders entered within 30 minutes of a relevant alert. */
export interface AffectedStation {
  complexId: number;
  latitude: number;
  longitude: number;
  lines: string[];
  affectedRidership: number;
  alertIds: number[];
}

export interface DaySummary {
  date: string;
  totalRidership: number;
  alerts: Alert[];
  affectedStations: AffectedStation[];
}
