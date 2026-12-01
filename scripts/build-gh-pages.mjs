/**
 * Membangun kedua website pelanggan (Showroom + Bengkel) sebagai paket statis tunggal
 * untuk GitHub Pages di `_site/`:
 *   - `_site/`         -> https://<user>.github.io/<repo>/
 *   - `_site/bengkel/` -> https://<user>.github.io/<repo>/bengkel/
 *
 * Skrip ini bekerja pada salinan sementara `.pages-build/` sehingga kode sumber asli
 * (`app/api/` dan `force-dynamic` untuk SQLite lokal) tetap utuh 100%.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stageDir = path.join(rootDir, ".pages-build");
const siteDir = path.join(rootDir, "_site");
const dbPath = path.join(rootDir, "database", "bob.sqlite");

const repoName = process.env.PAGES_REPO_NAME || "car-showroom";
const siteOrigin = (process.env.PAGES_ORIGIN || "https://fhereloddo.github.io").replace(/\/$/, "");
const showroomBase = `/${repoName}`;
const bengkelBase = `/${repoName}/bengkel`;

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    ...opts,
  });
  if (res.status !== 0) {
    throw new Error(`Perintah gagal (${res.status}): ${cmd} ${args.join(" ")}`);
  }
}

function copyDirClean(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (["node_modules", ".next", "out", ".git"].includes(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyDirClean(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

function stripForceDynamic(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      stripForceDynamic(p);
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      const content = fs.readFileSync(p, "utf8");
      if (content.includes('export const dynamic = "force-dynamic"')) {
        fs.writeFileSync(p, content.replace(/export const dynamic = "force-dynamic";\r?\n?/g, ""), "utf8");
      }
    }
  }
}

// 1. Pastikan database contoh ada untuk dibaca saat static generation
if (!fs.existsSync(dbPath)) {
  run(process.execPath, [path.join(rootDir, "scripts", "seed-db.mjs")], { cwd: rootDir });
}

// 2. Bersihkan direktori build sementara & output
for (const dir of [stageDir, siteDir]) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
}
fs.mkdirSync(stageDir, { recursive: true });
fs.mkdirSync(siteDir, { recursive: true });

const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";

function buildStaticApp({ appName, basePath, extraEnv }) {
  const srcApp = path.join(rootDir, appName);
  const dstApp = path.join(stageDir, appName);
  copyDirClean(srcApp, dstApp);

  // Tautkan node_modules agar cepat tanpa install ulang
  const srcNm = path.join(srcApp, "node_modules");
  const dstNm = path.join(dstApp, "node_modules");
  if (!fs.existsSync(srcNm)) {
    throw new Error(`node_modules tidak ditemukan di ${srcApp}. Jalankan \`npm run setup\` terlebih dahulu.`);
  }
  fs.symlinkSync(srcNm, dstNm, process.platform === "win32" ? "junction" : "dir");

  // Hapus app/api dan force-dynamic hanya di salinan staging statis
  const apiDir = path.join(dstApp, "app", "api");
  if (fs.existsSync(apiDir)) fs.rmSync(apiDir, { recursive: true, force: true });
  stripForceDynamic(path.join(dstApp, "app"));

  console.log(`\n[pages] Membangun ${appName} (basePath=${basePath})...`);
  run(npmCmd, ["run", "build"], {
    cwd: dstApp,
    env: {
      ...process.env,
      STATIC_EXPORT: "1",
      NEXT_PUBLIC_BASE_PATH: basePath,
      BOB_DB_PATH: dbPath,
      ...extraEnv,
    },
  });

  return path.join(dstApp, "out");
}

try {
  const showroomOut = buildStaticApp({
    appName: "website-otobutik",
    basePath: showroomBase,
    extraEnv: {
      NEXT_PUBLIC_BENGKEL_URL: `${siteOrigin}${bengkelBase}/`,
    },
  });

  const bengkelOut = buildStaticApp({
    appName: "website-bengkel",
    basePath: bengkelBase,
    extraEnv: {
      NEXT_PUBLIC_STATIC_DEMO: "1",
      NEXT_PUBLIC_OTOBUTIK_URL: `${siteOrigin}${showroomBase}/`,
    },
  });

  // Gabungkan: Showroom di root `_site/`, Bengkel di `_site/bengkel/`
  fs.cpSync(showroomOut, siteDir, { recursive: true });
  fs.cpSync(bengkelOut, path.join(siteDir, "bengkel"), { recursive: true });
  fs.writeFileSync(path.join(siteDir, ".nojekyll"), "", "utf8");

  console.log(`\n[pages] Selesai! Paket statis siap di ${siteDir}`);
  console.log(`  • Showroom : ${siteOrigin}${showroomBase}/`);
  console.log(`  • Bengkel  : ${siteOrigin}${bengkelBase}/`);
} finally {
  // Lepas tautan node_modules sebelum menghapus direktori staging
  for (const appName of ["website-otobutik", "website-bengkel"]) {
    const linkPath = path.join(stageDir, appName, "node_modules");
    try {
      if (fs.lstatSync(linkPath).isSymbolicLink()) fs.unlinkSync(linkPath);
    } catch {
      // abaikan jika tidak ada
    }
  }
  if (fs.existsSync(stageDir)) {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
}
