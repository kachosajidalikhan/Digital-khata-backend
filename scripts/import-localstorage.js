// Imports a backup JSON made by the OLD frontend (Reports > Backup) into a shop.
// usage: node scripts/import-localstorage.js backup.json <shopId>
// Numeric ids are replaced with UUIDs; payments.entryId is re-linked to the new entry UUIDs.
import { readFileSync } from "node:fs";
import { connectMongo, disconnectMongo } from "../src/db/mongo.js";
import { Shop } from "../src/db/models/index.js";
import { push } from "../src/services/sync.service.js";
import { newId } from "../src/utils/ids.js";

const [file, shopId] = process.argv.slice(2);
if (!file || !shopId) { console.error("usage: node scripts/import-localstorage.js backup.json <shopId>"); process.exit(1); }
const db = JSON.parse(readFileSync(file, "utf8"));

const entryIds = new Map((db.entries || []).map((e) => [e.id, newId()]));
const clean = ({ id, raw, kind, ...rest }) => rest;
const changes = [
  ...(db.customers || []).map((c) => ({ id: newId(), collection: "customers", data: clean(c) })),
  ...(db.items || []).map((i) => ({ id: newId(), collection: "items", data: clean(i) })),
  ...(db.entries || []).map((e) => ({ id: entryIds.get(e.id), collection: "entries", data: clean(e) })),
  ...(db.payments || []).map((p) => ({ id: newId(), collection: "payments", data: { ...clean(p), entryId: p.entryId ? entryIds.get(p.entryId) || null : null } })),
  ...(db.misc || []).map((m) => ({ id: newId(), collection: "misc", data: clean(m) })),
].map((c) => ({ ...c, deleted: false }));

await connectMongo();
if (!(await Shop.exists({ _id: shopId }))) { console.error("Shop not found:", shopId); process.exit(1); }
if (db.settings) await Shop.updateOne({ _id: shopId }, { $set: { settings: db.settings } });

let ok = 0; const bad = [];
for (let i = 0; i < changes.length; i += 100) {
  const batch = changes.slice(i, i + 100);
  (await push(shopId, batch)).forEach((r, k) => (r.status === "ok" ? ok++ : bad.push({ collection: batch[k].collection, ...r })));
}
console.log(`Imported ${ok}/${changes.length}`);
if (bad.length) console.log("Rejected:", JSON.stringify(bad.slice(0, 20), null, 1));
await disconnectMongo();
