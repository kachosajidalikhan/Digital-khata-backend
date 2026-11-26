import { randomUUID } from "node:crypto";
export const newId = () => randomUUID();
// Human readable reference that cannot collide across devices: PUR-A1-0007
export const makeRef = (prefix, deviceCode, n) => `${prefix}-${deviceCode}-${String(n).padStart(4, "0")}`;
