/** MLB schedules run on US Eastern time, so "today" means today in New York. */
export const SLATE_TIME_ZONE = "America/New_York";

const easternDateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: SLATE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Current date in America/New_York as YYYY-MM-DD, optionally shifted by whole
 * days. Using UTC instead would roll over to tomorrow around 7–8pm Eastern,
 * while tonight's games are still being played.
 */
export function easternDate(offsetDays = 0, now: Date = new Date()) {
  const today = easternDateFormat.format(now);
  if (!offsetDays) return today;
  const [year, month, day] = today.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + offsetDays)).toISOString().slice(0, 10);
}
