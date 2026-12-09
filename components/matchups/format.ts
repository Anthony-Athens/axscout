export const pct = (value: number | null) => value === null ? "—" : `${(value * 100).toFixed(1)}%`;
export const num = (value: number | null, digits = 1) => value === null ? "—" : value.toFixed(digits);
export const rate = (value: number | null) => value === null ? "—" : value.toFixed(3).replace(/^0/, "");
export const mph = (value: number | null) => value === null ? "—" : `${value.toFixed(1)} mph`;
