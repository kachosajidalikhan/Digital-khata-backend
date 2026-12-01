import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { Shop, User } from "../db/models/index.js";
import { HttpError } from "../middleware/error.js";
import { newId } from "../utils/ids.js";

const tokens = (u) => ({
  token: jwt.sign({ sub: u._id, shopId: u.shopId, role: u.role }, env.JWT_SECRET, { expiresIn: "15m" }),   // "token" = what the current frontend apiClient expects
  refreshToken: jwt.sign({ sub: u._id, tv: u.tokenVersion }, env.JWT_REFRESH_SECRET, { expiresIn: "30d" }),
});
const session = (u, shop) => ({ ...tokens(u), username: u.username, role: u.role, shopId: u.shopId, shopName: shop?.name || "" });

export async function register({ shopName, username, password }) {
  if (env.ALLOW_REGISTER !== "true") throw new HttpError(403, "Registration is disabled", "forbidden");
  if (await User.exists({ username: username.toLowerCase() })) throw new HttpError(409, "Username already taken", "exists");
  const shop = await Shop.create({ _id: newId(), name: shopName });
  try {
    const user = await User.create({ _id: newId(), shopId: shop._id, username, passwordHash: await bcrypt.hash(password, 10), role: "owner" });
    return session(user, shop);
  } catch (e) {
    await Shop.deleteOne({ _id: shop._id });
    if (e.code === 11000) throw new HttpError(409, "Username already taken", "exists");
    throw e;
  }
}

export async function login({ username, password }) {
  const user = await User.findOne({ username: username.toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    throw new HttpError(401, "Wrong username or password", "bad_credentials");
  // password sahi hone ke baad hi batao ke account band hai (anjaan logon ko pata na chale)
  if (!user.active) throw new HttpError(403, "Account disabled", "account_disabled");
  return session(user, await Shop.findById(user.shopId).lean());
}

export async function refresh(refreshToken) {
  let p;
  try { p = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET); } catch { throw new HttpError(401, "Session expired", "auth"); }
  const user = await User.findById(p.sub);
  if (!user) throw new HttpError(401, "Session expired", "auth");
  if (!user.active) throw new HttpError(403, "Account disabled", "account_disabled");
  if (user.tokenVersion !== p.tv) throw new HttpError(401, "Session expired", "auth");
  return session(user, await Shop.findById(user.shopId).lean());
}

export const logout = (userId) => User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });

export async function createStaff(shopId, { username, password }) {
  if (await User.exists({ username: username.toLowerCase() })) throw new HttpError(409, "Username already taken", "exists");
  const u = await User.create({ _id: newId(), shopId, username, passwordHash: await bcrypt.hash(password, 10), role: "staff" });
  return { id: u._id, username: u.username, role: u.role };
}
