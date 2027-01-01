import {
  addDays,
  isCoveredDate,
  MAX_DATE,
  MIN_DATE,
} from "../shared/day-summary.ts";
import { summarizeDay } from "./summarize-day.ts";

interface StationRow {
  complex_id: number;
  lines: string;
  latitude: number;
  longitude: number;
}

interface RidershipRow {
  date: string;
  complex_id: number;
  hourly: string;
}

interface AlertRow {
  alert_id: number;
  timestamp: string;
  affected_lines: string;
  status_label: string;
  description: string;
}

async function loadDay(db: D1Database, date: string) {
  const nextDate = addDays(date, 1);
  const [stations, ridership, alerts] = (await db.batch([
    db.prepare("SELECT complex_id, lines, latitude, longitude FROM stations"),
    db
      .prepare(
        "SELECT date, complex_id, hourly FROM daily_ridership WHERE date IN (?, ?)",
      )
      .bind(date, nextDate),
    db
      .prepare(
        `SELECT alert_id, timestamp, affected_lines, status_label, description
         FROM alerts
         WHERE timestamp BETWEEN ? AND ?
         ORDER BY timestamp, alert_id`,
      )
      .bind(`${date} 00:00:00`, `${nextDate} 00:00:00`),
  ])) as [D1Result<StationRow>, D1Result<RidershipRow>, D1Result<AlertRow>];

  return summarizeDay(
    date,
    stations.results.map((row) => ({
      complexId: row.complex_id,
      latitude: row.latitude,
      longitude: row.longitude,
      lines: JSON.parse(row.lines) as string[],
    })),
    ridership.results.map((row) => ({
      date: row.date,
      complexId: row.complex_id,
      hourly: JSON.parse(row.hourly) as (number | null)[],
    })),
    alerts.results.map((row) => ({
      alertId: row.alert_id,
      timestamp: row.timestamp,
      affectedLines: JSON.parse(row.affected_lines) as string[],
      statusLabel: row.status_label,
      description: row.description,
    })),
  );
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const date = /^\/api\/days\/([^/]+)$/.exec(pathname)?.[1];

    if (date === undefined) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    if (request.method !== "GET") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers: { Allow: "GET" } },
      );
    }
    if (!isCoveredDate(date)) {
      return Response.json(
        { error: `Date must be between ${MIN_DATE} and ${MAX_DATE}` },
        { status: 400 },
      );
    }

    return Response.json(await loadDay(env.DB, date), {
      headers: { "Cache-Control": "public, max-age=86400" },
    });
  },
} satisfies ExportedHandler<Env>;
