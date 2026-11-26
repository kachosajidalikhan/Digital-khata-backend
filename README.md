# Khata Server (Node.js + Express + MongoDB)

Same layering as the Hotel Management backend: config → db → repositories → services → routes, with the sync logic in `services/sync*.js`.

## Run
```
cp .env.example .env     # fill MONGO_URI + secrets
npm install
npm run seed             # optional demo shop (demo / demo12345)
npm run dev
npm test
```

## API
| Method | Path | Notes |
|---|---|---|
| POST | /api/auth/register, /login, /refresh, /logout | login returns `{ token, refreshToken, shopName, username, role }` |
| POST | /api/auth/staff | owner creates a staff user |
| POST | /api/sync/push | `{ changes:[{ id(uuid), collection, data, deleted, clientUpdatedAt }] }` -> `{ results:[{ id, status:"ok"/"rejected", seq, reason }] }` |
| GET | /api/sync/pull?since=N | -> `{ changes, nextSince, hasMore }`, loop while `hasMore` |
| GET | /api/reports/summary | receivable + per customer balance |
| GET | /api/health | |

## Client contract (implemented in the frontend: src/services/sync)
- Change `id` = the record's UUID (customers: `cid`, other records: `uid`). Records point to their customer by `cid` (UUID). CNIC is optional (`cnicNo`, unique per shop only when filled).
- The device-local number (PUR-0007) travels as `data.no`; `payments.entryId` is the entry's UUID.
- `collection` is one of `customers, items, entries, payments, misc`.
- Remove an outbox item when its result is `ok` **or** `rejected` (a rejected item will never succeed; show `reason` to the user). Keep it only on network/5xx errors.
- Ledger records (`entries, payments, misc`) are never deleted, only voided. `cid`, `lines`, `type`, `entryId` never change; date/amount/paid/method may be corrected (the app keeps each edit in `history`).
- Pull cursor is `seq` (server counter), never the phone's clock.
- Duplicate CNIC created on two devices comes back as `rejected / duplicate`: the app lists it so the user can fix it.
- Access token lives 15 min: on 401 call `/auth/refresh` once, then retry. The app must keep working offline without a token.

## Notes
- Sync writes are serialized per shop in memory: run ONE server instance (or add a Mongo lock before scaling out).
- `scripts/import-localstorage.js` moves an old backup JSON into a shop.
- `services/backup.service.js` wraps `mongodump` (tools must be installed).

## Upgrading an old database
Customers used to be unique on `cnic`. Drop the old index once: `db.customers.dropIndex("shopId_1_cnic_1")` (or drop the dev collections). `scripts/import-localstorage.js` is for old-format backups only; the new app uploads its own local data on first login.
