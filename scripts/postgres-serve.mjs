import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bin = path.join(root, ".data", "local-pg", "node_modules", "@embedded-postgres", "windows-x64", "native", "bin");
const pgCtl = path.join(bin, "pg_ctl.exe");
const initdb = path.join(bin, "initdb.exe");
const dataDir = path.join(root, ".data", "pgdata");
const logFile = path.join(root, ".data", "pg.log");

if (!existsSync(pgCtl)) {
  console.error("Local Postgres binaries are missing.");
  process.exit(1);
}

if (!existsSync(path.join(dataDir, "PG_VERSION"))) {
  const directory = mkdtempSync(path.join(tmpdir(), "picora-pg-"));
  const passwordFile = path.join(directory, "password");
  writeFileSync(passwordFile, "picora\n");
  const created = spawnSync(initdb, [
    `--pgdata=${dataDir}`,
    "--auth=password",
    "--username=picora",
    `--pwfile=${passwordFile}`,
    "--encoding=UTF8",
    "--locale=C",
  ], { stdio: "inherit", windowsHide: true });
  rmSync(directory, { recursive: true, force: true });
  if (created.status !== 0) process.exit(created.status ?? 1);
}

const status = spawnSync(pgCtl, ["-D", dataDir, "status"], { windowsHide: true });
if (status.status === 0) process.exit(0);

console.log("Starting local database...");
const started = spawnSync(pgCtl, ["-D", dataDir, "-l", logFile, "-w", "-t", "20", "-o", "-p 5434", "start"], {
  stdio: "inherit",
  windowsHide: true,
});
if (started.status !== 0) process.exit(started.status ?? 1);
console.log("Database is ready.");
