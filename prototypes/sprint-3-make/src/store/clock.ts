import data from "../data/loadPlaces";
import { getMode } from "./mode";

/**
 * The app's "now". Real mode: the device clock. Demo (house rule 14): today's
 * date at data.now (9:41 AM), so open/closed and the status bar never move.
 */
export function now(): Date {
  const date = new Date();
  if (getMode() === "real") return date;
  const hour = Math.floor(data.now.time);
  const minute = Math.round((data.now.time - hour) * 60);
  date.setHours(hour, minute, 0, 0);
  return date;
}

/** Decimal hours since local midnight (9:41 is 9.683). */
export function hourOf(date: Date): number {
  return date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
}

/** YYYY-MM-DD from local time, never UTC, so a 10 PM dinner stays on today. */
export function localDateString(date: Date = now()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayString(): string {
  return localDateString(now());
}

/** The phone-frame status bar: Demo stays 9:41, Real shows the device time. */
export function statusBarTime(): string {
  if (getMode() !== "real") return "9:41";
  const date = new Date();
  return `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, "0")}`;
}
