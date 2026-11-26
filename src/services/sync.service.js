import { COLLECTIONS } from "../config/constants.js";
import { nextSeq } from "../db/models/Counter.js";
import { REPOS } from "../repositories/index.js";
import { DATA_SCHEMAS } from "../validators/index.js";
import { decideChange, extractData } from "./syncRules.js";

// One writer per shop at a time. Without this, seq 6 could be saved before seq 5 and a client
// that already pulled up to 6 would never see 5. (Single server instance; for several
// instances use a Mongo-based lock or route a shop to one instance.)
const locks = new Map();
function withShopLock(shopId, fn) {
  const prev = locks.get(shopId) || Promise.resolve();
  const run = prev.then(fn);
  const tail = run.catch(() => {});
  locks.set(shopId, tail);
  tail.then(() => { if (locks.get(shopId) === tail) locks.delete(shopId); });
  return run;
}

async function applyOne(shopId, c) {
  const repo = REPOS[c.collection];
  const parsed = DATA_SCHEMAS[c.collection].safeParse(c.data);
  if (!parsed.success) {
    return { id: c.id, status: "rejected", reason: "invalid_data", details: parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`) };
  }
  const existing = await repo.findOne(shopId, c.id);
  const d = decideChange(c.collection, existing && { data: extractData(existing), deleted: existing.deleted }, { data: parsed.data, deleted: c.deleted });
  if (d.action === "noop") return { id: c.id, status: "ok", seq: existing.seq };
  if (d.action === "reject") return { id: c.id, status: "rejected", reason: d.reason };
  try {
    const seq = await nextSeq(shopId);
    await repo.upsertSynced(shopId, c.id, parsed.data, { deleted: c.deleted, clientUpdatedAt: c.clientUpdatedAt, seq });
    return { id: c.id, status: "ok", seq };
  } catch (e) {
    if (e.code === 11000) return { id: c.id, status: "rejected", reason: "duplicate" };   // e.g. same CNIC created on two devices
    throw e;
  }
}

// Idempotent: sending the same batch twice is safe. results[i] belongs to changes[i].
export const push = (shopId, changes) => withShopLock(shopId, async () => {
  const results = [];
  for (const c of changes) results.push(await applyOne(shopId, c));
  return results;
});

// Everything that changed after `since`, oldest first, across all collections.
export async function pull(shopId, since, limit = 500) {
  const lists = await Promise.all(COLLECTIONS.map(async (name) =>
    (await REPOS[name].changedSince(shopId, since, limit + 1)).map((d) => ({ id: d._id, collection: name, data: extractData(d), deleted: d.deleted, seq: d.seq }))));
  const merged = lists.flat().sort((a, b) => a.seq - b.seq);
  const page = merged.slice(0, limit);
  return { changes: page, nextSince: page.length ? page[page.length - 1].seq : since, hasMore: merged.length > limit };
}
