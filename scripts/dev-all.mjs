import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dbPath = path.join(rootDir, "database", "bob.sqlite");

if (!fs.existsSync(dbPath)) {
  console.log("[dev] database/bob.sqlite belum ditemukan. Menjalankan `npm run seed` dulu...");
  const seed = spawn(process.execPath, [path.join(rootDir, "scripts", "seed-db.mjs")], {
    cwd: rootDir,
    stdio: "inherit",
  });
  await new Promise((resolve, reject) => {
    seed.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`Seed gagal (exit ${code})`))));
  });
}

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

const apps = [
  { name: "showroom", dir: "website-otobutik", port: 3003, color: "\x1b[36m" },
  { name: "bengkel ", dir: "website-bengkel", port: 3004, color: "\x1b[33m" },
];
const reset = "\x1b[0m";

console.log("\nMenjalankan kedua website pelanggan Bandung Oto Butik:");
console.log("  • Showroom : http://localhost:3003");
console.log("  • Bengkel  : http://localhost:3004");
console.log("Tekan Ctrl+C untuk menghentikan keduanya.\n");

const children = apps.map((app) => {
  const child = spawn(npmCmd, ["run", "dev"], {
    cwd: path.join(rootDir, app.dir),
    stdio: ["ignore", "pipe", "pipe"],
    shell: isWin,
  });

  const prefix = `${app.color}[${app.name}]${reset} `;
  const pipeLines = (stream, target) => {
    let buf = "";
    stream.on("data", (chunk) => {
      buf += chunk.toString();
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() ?? "";
      for (const line of lines) {
        if (line.trim().length > 0) target.write(`${prefix}${line}\n`);
      }
    });
  };

  pipeLines(child.stdout, process.stdout);
  pipeLines(child.stderr, process.stderr);

  child.on("exit", (code) => {
    if (code !== null && code !== 0) {
      console.error(`${prefix}berhenti dengan kode ${code}`);
    }
  });
  return child;
});

const shutdown = () => {
  for (const child of children) {
    if (!child.killed) {
      child.kill("SIGTERM");
    }
  }
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
