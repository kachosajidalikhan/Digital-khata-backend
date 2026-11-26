// node scripts/seed.js  -> creates a demo shop + owner (user: demo / password: demo12345)
import { connectMongo, disconnectMongo } from "../src/db/mongo.js";
import * as auth from "../src/services/auth.service.js";

await connectMongo();
try {
  const s = await auth.register({ shopName: "Demo Shop", username: "demo", password: "demo12345" });
  console.log("Created shop", s.shopId, "user", s.username);
} catch (e) { console.log("Seed skipped:", e.message); }
await disconnectMongo();
