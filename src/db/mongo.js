import mongoose from "mongoose";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]); 

export async function connectMongo() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  logger.info("MongoDB connected");
}
export const disconnectMongo = () => mongoose.disconnect();
