/**
 * Shared number formatting for tables, cards and charts.
 *
 * Every helper accepts null/undefined (and numeric strings, which Supabase
 * returns for `numeric` columns) and renders a missing value as MISSING.
 */

export const MISSING = "—";

export type Numberish = number | string | null | undefined;

/** Parses a number or numeric string; anything else becomes null. */
export function toNumber(value: Numberish): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Fixed decimals: num(3.14159) → "3.1", num(3.14159, 2) → "3.14". */
export function num(value: Numberish, digits = 1) {
  const number = toNumber(value);
  return number === null ? MISSING : number.toFixed(digits);
}

/** Whole number: int(41.6) → "42". */
export function int(value: Numberish) {
  const number = toNumber(value);
  return number === null ? MISSING : Math.round(number).toString();
}

/** A 0–1 share as a percentage: pct(0.2534) → "25.3%", pct(0.2534, 0) → "25%". */
export function pct(value: Numberish, digits = 1) {
  const number = toNumber(value);
  return number === null ? MISSING : `${(number * 100).toFixed(digits)}%`;
}

/** Baseball rate stat without the leading zero: rate(0.3127) → ".313". */
export function rate(value: Numberish, digits = 3) {
  const number = toNumber(value);
  return number === null ? MISSING : number.toFixed(digits).replace(/^(-?)0\./, "$1.");
}

/** Signed value: signed(12) → "+12", signed(-0.5, 2) → "-0.50". */
export function signed(value: Numberish, digits = 0) {
  const number = toNumber(value);
  if (number === null) return MISSING;
  const formatted = number.toFixed(digits);
  return number > 0 ? `+${formatted}` : formatted;
}

/** Number with a unit: withUnit(95.42, 1, "mph") → "95.4 mph". */
export function withUnit(value: Numberish, digits: number, unit: string) {
  const number = toNumber(value);
  return number === null ? MISSING : `${number.toFixed(digits)} ${unit}`;
}

export const mph = (value: Numberish) => withUnit(value, 1, "mph");
export const rpm = (value: Numberish) => withUnit(value, 0, "rpm");

/** American moneyline: moneyline(145) → "+145", moneyline(-120) → "-120". */
export function moneyline(value: Numberish) {
  const price = toNumber(value);
  if (price === null) return MISSING;
  const rounded = Math.round(price);
  return rounded > 0 ? `+${rounded}` : `${rounded}`;
}

/** Ordinal: ordinal(1) → "1st", ordinal(22) → "22nd", ordinal(13) → "13th". */
export function ordinal(value: number) {
  const mod100 = value % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
  switch (value % 10) {
    case 1: return `${value}st`;
    case 2: return `${value}nd`;
    case 3: return `${value}rd`;
    default: return `${value}th`;
  }
}
