/**
 * Inisialisasi & seed database SQLite demo (`database/bob.sqlite`) untuk pengembangan
 * website publik Bandung Oto Butik (Showroom & Bengkel).
 *
 * - Membutuhkan Node.js >= 22.5 (`node:sqlite` built-in, tanpa dependensi eksternal)
 * - Idempoten secara default; gunakan `--reset` untuk membuat ulang dari nol.
 * - Semua angka, pelanggan, dan unit di sini adalah DATA CONTOH untuk pengembangan lokal.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 5)) {
  console.error(
    `[ERROR] Node.js >= 22.5.0 diperlukan (untuk modul bawaan node:sqlite). Versi Anda: v${process.versions.node}`
  );
  process.exit(1);
}

if (process.argv.includes("--check-node")) {
  console.log(`[OK] Node.js v${process.versions.node} kompatibel.`);
  process.exit(0);
}

const { DatabaseSync } = await import("node:sqlite");

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dbDir = path.join(rootDir, "database");
const schemaPath = path.join(dbDir, "skema-sqlite.sql");
const dbPath = process.env.BOB_DB_PATH
  ? path.resolve(process.env.BOB_DB_PATH)
  : path.join(dbDir, "bob.sqlite");

const reset = process.argv.includes("--reset");
if (reset) {
  for (const suffix of ["", "-wal", "-shm"]) {
    const f = `${dbPath}${suffix}`;
    if (fs.existsSync(f)) fs.rmSync(f, { force: true });
  }
  console.log("[seed] Database lama dihapus (--reset).");
}

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec("PRAGMA foreign_keys = ON;");
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA busy_timeout = 5000;");

// 1. Terapkan skema 34 tabel resmi
const schemaSql = fs.readFileSync(schemaPath, "utf8");
db.exec(schemaSql);

// Cek apakah sudah terisi
const existingStocks = db.prepare("SELECT COUNT(*) AS c FROM vehicle_stocks").get().c;
const existingCats = db.prepare("SELECT COUNT(*) AS c FROM service_categories").get().c;
if (existingStocks > 0 && existingCats > 0 && !reset) {
  console.log(
    `[seed] Database sudah terisi (${existingStocks} unit showroom, ${existingCats} kategori servis). Gunakan \`npm run seed:reset\` bila ingin mereset.`
  );
  db.close();
  process.exit(0);
}

function isoDateDaysAgo(days) {
  const d = new Date(Date.now() - days * 86400 * 1000);
  return d.toISOString().slice(0, 10);
}

db.exec("BEGIN IMMEDIATE;");
try {
  // 2. Pengguna sistem contoh (dibutuhkan foreign key created_by/dibuat_oleh)
  const insUser = db.prepare(
    `INSERT OR IGNORE INTO users (nama, email, password_hash, peran, portal, is_active)
     VALUES (?, ?, 'demo-placeholder-hash', ?, ?, 1)`
  );
  insUser.run("Admin Showroom (Contoh)", "admin.showroom@otobutik.demo", "admin", "showroom");
  insUser.run("Resepsionis Bengkel (Contoh)", "resepsionis.bengkel@otobutik.demo", "resepsionis", "bengkel");
  insUser.run("Pak Joko (Mekanik Contoh)", "mekanik@otobutik.demo", "mekanik", "bengkel");

  const adminId = db.prepare("SELECT id FROM users WHERE email = ?").get("admin.showroom@otobutik.demo").id;
  const resepId = db.prepare("SELECT id FROM users WHERE email = ?").get("resepsionis.bengkel@otobutik.demo").id;
  const mekUserId = db.prepare("SELECT id FROM users WHERE email = ?").get("mekanik@otobutik.demo").id;

  // 3. Lokasi cabang showroom
  const insLoc = db.prepare("INSERT OR IGNORE INTO locations (kode, nama, is_active) VALUES (?, ?, 1)");
  insLoc.run("TAMBLONG", "Tamblong · Bandung");
  insLoc.run("PIK2", "PIK 2 · Jakarta");
  const tamblongId = db.prepare("SELECT id FROM locations WHERE kode = 'TAMBLONG'").get().id;
  const pik2Id = db.prepare("SELECT id FROM locations WHERE kode = 'PIK2'").get().id;

  // 4. Kategori servis bengkel
  const insCat = db.prepare("INSERT OR IGNORE INTO service_categories (kode, nama) VALUES (?, ?)");
  const categories = [
    ["MESIN", "Mesin & Tune-Up"],
    ["KAKI", "Kaki-Kaki & Suspensi"],
    ["REM", "Sistem Rem"],
    ["LISTRIK", "Kelistrikan & ECU"],
    ["AC", "AC & Kabin"],
    ["OVERHAUL", "Overhaul Transmisi/Mesin"],
    ["RINGAN", "Servis Berkala / Ringan"],
  ];
  for (const [kode, nama] of categories) insCat.run(kode, nama);
  const catId = (kode) => db.prepare("SELECT id FROM service_categories WHERE kode = ?").get(kode).id;

  // 5. Mekanik contoh
  db.prepare(
    `INSERT OR IGNORE INTO mechanics (user_id, kode, nama, level, telepon, is_active)
     VALUES (?, 'MEK-01', 'Pak Joko', 'senior', '0812-2001-0001', 1)`
  ).run(mekUserId);
  const mekId = db.prepare("SELECT id FROM mechanics WHERE kode = 'MEK-01'").get().id;

  // 6. Stok unit showroom contoh (tampil di website-otobutik & /katalog; harga disembunyikan di UI)
  const insStock = db.prepare(
    `INSERT OR IGNORE INTO vehicle_stocks
      (kode_unit, merek_tipe, tahun, kilometer, nomor_polisi, jenis_kepemilikan, kategori_gerak,
       is_priority, priority_rank, status, location_id, tanggal_masuk, harga_jual, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'tersedia', ?, ?, ?, ?)`
  );
  const sampleUnits = [
    ["BOB-2026-001", "Mercedes-Benz A45 AMG 4MATIC", 2018, 28400, "D 1727 MQ", "beli_putus", "fast", 1, 1, tamblongId, isoDateDaysAgo(18), 895000000],
    ["BOB-2026-002", "Porsche 718 Boxster S", 2018, 18400, "B 718 BOB", "beli_putus", "slow", 1, 2, pik2Id, isoDateDaysAgo(45), 1490000000],
    ["BOB-2026-003", "Mercedes-Benz C200 Avantgarde", 2022, 21800, "B 2099 OTO", "join", "fast", 1, 3, pik2Id, isoDateDaysAgo(12), 745000000],
    ["BOB-2026-004", "BMW 320i M Sport", 2021, 34200, "D 1420 BOB", "beli_putus", "fast", 0, null, tamblongId, isoDateDaysAgo(22), 615000000],
    ["BOB-2026-005", "Mercedes-Benz GLE 400 AMG Line", 2019, 39500, "D 400 GLE", "beli_putus", "fast", 0, null, tamblongId, isoDateDaysAgo(15), 980000000],
    ["BOB-2026-006", "Toyota Alphard 2.5 G ATPM", 2022, 24500, "D 1818 BOB", "join", "fast", 0, null, pik2Id, isoDateDaysAgo(9), 1085000000],
  ];
  for (const u of sampleUnits) {
    insStock.run(...u, adminId);
  }

  // 7. Pelanggan & kendaraan contoh untuk menguji /cek-servis & /garansi di website-bengkel
  const insCust = db.prepare(
    `INSERT INTO customers (nama, telepon, alamat, portal_asal, catatan, created_by)
     VALUES (?, ?, ?, 'bengkel', ?, ?)`
  );
  const cSinta = Number(
    insCust.run("Sinta Maharani", "0812-2200-0202", "Jl. Dago Pakar Barat No. 11, Bandung", "Data contoh uji cek-servis & persetujuan estimasi", resepId)
      .lastInsertRowid
  );
  const cHendra = Number(
    insCust.run("Hendra Gunawan", "0811-2200-0101", "Jl. Cipaganti No. 42, Bandung", "Data contoh uji garansi aktif", resepId)
      .lastInsertRowid
  );

  const insSv = db.prepare(
    `INSERT INTO service_vehicles (nomor_polisi, merek_tipe, tahun, customer_id) VALUES (?, ?, ?, ?)`
  );
  const svSinta = Number(insSv.run("D 887 SNT", "Mercedes-Benz C250 AMG", 2019, cSinta).lastInsertRowid);
  const svHendra = Number(insSv.run("D 1104 HND", "Toyota Alphard 2.5 G", 2020, cHendra).lastInsertRowid);

  const insWo = db.prepare(
    `INSERT INTO work_orders
      (nomor_wo, service_vehicle_id, customer_id, sumber, odometer_masuk, keluhan_awal,
       prioritas, status, total_disetujui, total_dp, sisa_tagihan,
       qc_item_selesai, qc_part_tercatat, qc_biaya_terhitung,
       tanggal_mulai_garansi, dibuat_oleh, ditutup_pada, created_at)
     VALUES (?, ?, ?, 'pelanggan_luar', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  // WO aktif (menunggu persetujuan estimasi & DP) -> uji di /cek-servis (Plat: D 887 SNT, 4 digit HP: 0202)
  const woAktif = Number(
    insWo.run(
      "WO-2026-005",
      svSinta,
      cSinta,
      63400,
      "Transmisi kadang menyentak saat perpindahan rendah dan indikator check engine menyala",
      "urgent",
      "menunggu_dp",
      2400000,
      0,
      2400000,
      0,
      0,
      0,
      null,
      resepId,
      null,
      `${isoDateDaysAgo(2)} 10:30:00`
    ).lastInsertRowid
  );

  const insItem = db.prepare(
    `INSERT INTO work_order_items
      (work_order_id, service_category_id, uraian, harga_jasa, harga_part_estimasi,
       status_harga, status_persetujuan, status_kerja, mechanic_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insItem.run(woAktif, catId("LISTRIK"), "Pemindaian ECU Mercedes STAR & kalibrasi sensor oksigen", 850000, 1550000, "diketahui", "disetujui", "antre", mekId);
  insItem.run(woAktif, catId("OVERHAUL"), "Penggantian oli transmisi 7G-Tronic & filter kit OEM", 950000, 2650000, "diketahui", "menunggu", "antre", mekId);
  insItem.run(woAktif, catId("REM"), "Kuras minyak rem DOT 4 & pemeriksaan kampas rem depan", 450000, 350000, "diketahui", "menunggu", "antre", mekId);

  // WO selesai dengan garansi aktif 30 hari -> uji di /garansi (Plat: D 1104 HND, 4 digit HP: 0101)
  const tglSelesai = isoDateDaysAgo(5);
  const woGaransi = Number(
    insWo.run(
      "WO-2026-001",
      svHendra,
      cHendra,
      52400,
      "Servis berkala 50.000 km & penggantian kampas rem depan",
      "normal",
      "selesai",
      2850000,
      1000000,
      0,
      1,
      1,
      1,
      tglSelesai,
      resepId,
      `${tglSelesai} 16:20:00`,
      `${isoDateDaysAgo(7)} 09:15:00`
    ).lastInsertRowid
  );
  insItem.run(woGaransi, catId("RINGAN"), "Servis berkala 50.000 km + oli mesin full synthetic 5W-30", 650000, 1050000, "diketahui", "disetujui", "selesai", mekId);
  insItem.run(woGaransi, catId("REM"), "Penggantian kampas rem depan Brembo Set", 350000, 800000, "diketahui", "disetujui", "selesai", mekId);

  db.exec("COMMIT;");
  console.log(`[seed] Sukses membuat ${dbPath} (6 unit showroom, 7 kategori servis, 2 WO uji).`);
} catch (err) {
  db.exec("ROLLBACK;");
  console.error("[seed] Gagal:", err);
  process.exit(1);
} finally {
  db.close();
}
