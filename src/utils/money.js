// Round to 2 decimals so 0.1 * 3 style float errors never reach a balance.
export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const num = (v) => Number(v) || 0;
