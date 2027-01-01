import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// Dates and timestamps in the data are New York local time without an offset.
// They are parsed and formatted as UTC so that they read the same everywhere.

/** Format a 'YYYY-MM-DD' date, e.g. "Jan 10, 2024". */
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Format the weekday of a 'YYYY-MM-DD' date, e.g. "Wednesday". */
export function formatWeekday(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    timeZone: "UTC",
  });
}

/** Format the time of a 'YYYY-MM-DD HH:MM:SS' timestamp, e.g. "08:05 AM". */
export function formatTime(timestamp: string): string {
  return new Date(timestamp.replace(" ", "T") + "Z").toLocaleTimeString(
    "en-US",
    { hour: "2-digit", minute: "2-digit", timeZone: "UTC" },
  );
}
