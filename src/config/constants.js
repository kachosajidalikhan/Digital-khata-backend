export const COLLECTIONS = ["customers", "items", "entries", "payments", "misc"];
// Ledger records are append-only: never edited or deleted, only voided.
export const LEDGER_COLLECTIONS = ["entries", "payments", "misc"];
export const ROLES = { OWNER: "owner", STAFF: "staff" };
export const MISC_TYPES = ["udhaar", "return", "adjustment"];
export const CNIC_RE = /^\d{5}-\d{7}-\d$/;
