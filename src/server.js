import app from "./app.js";
import { env } from "./config/env.js";
import { connectMongo, disconnectMongo } from "./db/mongo.js";
import { logger } from "./utils/logger.js";

await connectMongo();
const server = app.listen(env.PORT, () => logger.info(`Khata server on :${env.PORT}`));

const stop = async () => { server.close(); await disconnectMongo(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
