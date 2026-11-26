import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { env } from "../config/env.js";

// Needs MongoDB Database Tools (mongodump) installed on the server. Atlas snapshots are the primary backup;
// this is for an extra off-site copy (e.g. upload the file to Google Drive afterwards).
export function backupNow(dir = "backups") {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `khata-${new Date().toISOString().replace(/[:.]/g, "-")}.gz`);
  return new Promise((resolve, reject) => {
    const p = spawn("mongodump", [`--uri=${env.MONGO_URI}`, `--archive=${file}`, "--gzip"], { stdio: "inherit" });
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve(file) : reject(new Error(`mongodump exited with ${code}`))));
  });
}
