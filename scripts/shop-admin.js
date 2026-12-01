// Admin CLI (sirf tum chalate ho):
//   node scripts/shop-admin.js create "Shop Name" username [password]
//   node scripts/shop-admin.js passwd username [newPassword]
//   node scripts/shop-admin.js disable username     (band: login aur sync dono rok do)
//   node scripts/shop-admin.js enable username
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { connectMongo, disconnectMongo } from "../src/db/mongo.js";
import { Shop, User } from "../src/db/models/index.js";
import { newId } from "../src/utils/ids.js";

const [cmd, a, b, c] = process.argv.slice(2);
const genPass = () => randomBytes(9).toString("base64url"); // 12 haroof
const fail = (m) => { console.error("Error:", m); process.exitCode = 1; };
const hash = (p) => bcrypt.hash(p, 10);

async function main() {
  if (cmd === "create") {
    const [shopName, username, password = genPass()] = [a, b, c];
    if (!shopName || shopName.trim().length < 2) return fail("dukaan ka naam likhein (kam az kam 2 haroof)");
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username || "")) return fail("username 3-30 haroof (a-z, 0-9, _ . -)");
    if (password.length < 8) return fail("password kam az kam 8 haroof ka ho");
    if (await User.exists({ username: username.toLowerCase() })) return fail("ye username pehle se maujood hai");
    const shop = await Shop.create({ _id: newId(), name: shopName.trim() });
    try {
      await User.create({ _id: newId(), shopId: shop._id, username, passwordHash: await hash(password), role: "owner" });
    } catch (e) {
      await Shop.deleteOne({ _id: shop._id }); // adhoora shop na rahe
      throw e;
    }
    console.log(`Shop: ${shop.name}\nShop ID: ${shop._id}\nUsername: ${username.toLowerCase()}\nPassword: ${password}\n(password sirf abhi dikh raha hai, kahin save kar lo)`);
    return;
  }

  const user = a && (await User.findOne({ username: a.toLowerCase() }));
  if (!user) return fail("is username ka user nahi mila");

  if (cmd === "passwd") {
    const password = b || genPass();
    if (password.length < 8) return fail("password kam az kam 8 haroof ka ho");
    // tokenVersion barhane se purane logins khud logout ho jate hain
    await User.updateOne({ _id: user._id }, { $set: { passwordHash: await hash(password) }, $inc: { tokenVersion: 1 } });
    console.log(`Naya password for ${user.username}: ${password}`);
  } else if (cmd === "disable") {
    await User.updateOne({ _id: user._id }, { $set: { active: false }, $inc: { tokenVersion: 1 } });
    console.log(`${user.username} band kar diya`);
  } else if (cmd === "enable") {
    await User.updateOne({ _id: user._id }, { $set: { active: true } });
    console.log(`${user.username} dobara chalu`);
  } else {
    fail("commands: create | passwd | disable | enable");
  }
}

await connectMongo();
try { await main(); } finally { await disconnectMongo(); }