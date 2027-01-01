import { expect, test } from "vitest";

import { type AlertWithLines, summarizeDay } from "./summarize-day.ts";

const DATE = "2024-01-10";

const STATIONS = [
  { complexId: 1, latitude: 40.7, longitude: -73.9, lines: ["N", "W"] },
  { complexId: 2, latitude: 40.8, longitude: -73.8, lines: ["6"] },
];

function hourly(ridersByHour: Record<number, number>) {
  return Array.from({ length: 24 }, (_, hour) => ridersByHour[hour] ?? null);
}

function alert(alertId: number, time: string, lines: string[]): AlertWithLines {
  return {
    alertId,
    timestamp: time.length > 8 ? time : `${DATE} ${time}`,
    affectedLines: lines,
    statusLabel: "delays",
    description: "",
  };
}

function summarize(
  ridersByHour: Record<number, number>,
  alerts: AlertWithLines[],
  nextDay: Record<number, number> = {},
) {
  return summarizeDay(
    DATE,
    STATIONS,
    [
      { date: DATE, complexId: 1, hourly: hourly(ridersByHour) },
      { date: "2024-01-11", complexId: 1, hourly: hourly(nextDay) },
    ],
    alerts,
  );
}

test("counts an hour within 30 minutes of an alert, inclusive", () => {
  const riders = { 7: 1, 8: 10, 9: 100, 10: 1000 };

  const affected = (time: string) =>
    summarize(riders, [alert(1, time, ["N"])]).affectedStations[0]
      ?.affectedRidership;

  expect(affected("08:29:00")).toBe(10);
  expect(affected("08:30:00")).toBe(110);
  expect(affected("08:31:00")).toBe(100);
});

test("only affects stations that share a line with the alert", () => {
  const { affectedStations } = summarizeDay(
    DATE,
    STATIONS,
    STATIONS.map(({ complexId }) => ({
      date: DATE,
      complexId,
      hourly: hourly({ 8: 5 }),
    })),
    [alert(1, "08:00:00", ["6", "7"])],
  );

  expect(affectedStations.map((s) => s.complexId)).toEqual([2]);
});

test("counts riders once when several alerts overlap", () => {
  const { affectedStations } = summarize({ 8: 10, 9: 20 }, [
    alert(1, "08:10:00", ["N"]),
    alert(2, "08:30:00", ["W"]),
  ]);

  expect(affectedStations).toMatchObject([
    { affectedRidership: 30, alertIds: [1, 2] },
  ]);
});

test("includes the hour starting at the following midnight", () => {
  const summary = summarize({ 0: 1 }, [alert(1, "23:45:00", ["N"])], {
    0: 7,
    1: 500,
  });

  expect(summary.totalRidership).toBe(8);
  expect(summary.affectedStations[0]?.affectedRidership).toBe(7);
});

test("does not expose the affected lines of alerts", () => {
  const { alerts } = summarize({}, [alert(1, "08:00:00", ["N"])]);

  expect(alerts).toEqual([
    {
      alertId: 1,
      timestamp: `${DATE} 08:00:00`,
      statusLabel: "delays",
      description: "",
    },
  ]);
});
