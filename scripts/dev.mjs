import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dbOnly = process.argv.includes("--db-only");
const postgresPkg = path.join(root, ".data", "local-pg", "node_modules", "embedded-postgres", "dist", "index.js");

const portOpen = (port) =>
  new Promise((resolve) => {
    const socket = net.connect({ port, host: "127.0.0.1" });
    const finish = (open) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(400);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
  });

const waitForPort = async (port, timeoutMs) => {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await portOpen(port)) return true;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return false;
};

if (!(await portOpen(5434))) {
  if (!existsSync(postgresPkg)) {
    console.warn("Postgres is not running on port 5434. Start Docker with npm run db:up, then run this again.");
  } else {
    const database = spawnSync(process.execPath, [path.join(root, "scripts", "postgres-serve.mjs")], {
      cwd: root,
      stdio: "inherit",
      windowsHide: true,
    });
    if (database.status !== 0 || !(await waitForPort(5434, 5_000))) {
      console.error("Database did not start. Details are in .data/pg.log");
      process.exit(database.status || 1);
    }
  }
}

if (dbOnly) process.exit(0);

if (await portOpen(5173)) {
  console.log("PICORA is already running at http://localhost:5173");
  process.exit(0);
}

const next = spawn(process.execPath, [path.join(root, "node_modules", "next", "dist", "bin", "next"), "dev", "--port", "5173"], {
  cwd: root,
  stdio: "inherit",
});
next.on("exit", (code) => process.exit(code ?? 0));
