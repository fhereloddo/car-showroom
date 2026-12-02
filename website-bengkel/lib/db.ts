import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const globalForDb = globalThis as unknown as {
  __bobBengkelWebDb?: Map<string, DatabaseSync>;
};

function resolveDbPath(): string {
  if (process.env.BOB_DB_PATH) {
    return path.resolve(process.env.BOB_DB_PATH);
  }
  return path.resolve(process.cwd(), "..", "database", "bob.sqlite");
}

function ensureBookingTable(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS service_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kode_booking TEXT NOT NULL UNIQUE,
      nama_pelanggan TEXT NOT NULL,
      telepon TEXT NOT NULL,
      nomor_polisi TEXT NOT NULL,
      merek_tipe TEXT NOT NULL,
      tahun INTEGER,
      service_category_id INTEGER REFERENCES service_categories(id),
      tanggal_kunjungan TEXT NOT NULL,
      jam_kunjungan TEXT NOT NULL DEFAULT 'pagi' CHECK (jam_kunjungan IN ('pagi', 'siang', 'sore')),
      keluhan TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'dikonfirmasi', 'masuk_wo', 'batal')),
      work_order_id INTEGER REFERENCES work_orders(id),
      diproses_oleh INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS service_bookings_category_idx ON service_bookings (service_category_id);
    CREATE INDEX IF NOT EXISTS service_bookings_wo_idx ON service_bookings (work_order_id);
    CREATE INDEX IF NOT EXISTS service_bookings_user_idx ON service_bookings (diproses_oleh);
    CREATE INDEX IF NOT EXISTS service_bookings_status_tgl_idx ON service_bookings (status, tanggal_kunjungan);
  `);
}

export function getDb(): DatabaseSync {
  const dbPath = resolveDbPath();
  if (!globalForDb.__bobBengkelWebDb) {
    globalForDb.__bobBengkelWebDb = new Map();
  }
  const existing = globalForDb.__bobBengkelWebDb.get(dbPath);
  if (existing) return existing;

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  ensureBookingTable(db);

  globalForDb.__bobBengkelWebDb.set(dbPath, db);
  return db;
}

export function withTransaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN IMMEDIATE;");
  try {
    const res = fn();
    db.exec("COMMIT;");
    return res;
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}

export function normalizePlat(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

export function extractDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function matchLast4Phone(storedPhone: string | null | undefined, hp4: string): boolean {
  const cleanStored = extractDigits(storedPhone ?? "");
  const cleanInput = extractDigits(hp4);
  if (cleanInput.length !== 4 || cleanStored.length < 4) return false;
  return cleanStored.endsWith(cleanInput);
}

/** Tanggal hari ini dalam zona waktu WIB (UTC+7), format YYYY-MM-DD. */
export function todayWibIso(): string {
  return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
