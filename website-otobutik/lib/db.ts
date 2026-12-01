import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { assetPath } from "./content";

const globalForDb = globalThis as unknown as {
  __bobPublicDb?: Map<string, DatabaseSync>;
};

function resolveDbPath(): string {
  if (process.env.BOB_DB_PATH) {
    return path.resolve(process.env.BOB_DB_PATH);
  }
  return path.resolve(process.cwd(), "..", "database", "bob.sqlite");
}

export function getPublicDb(): DatabaseSync {
  const dbPath = resolveDbPath();
  if (!globalForDb.__bobPublicDb) {
    globalForDb.__bobPublicDb = new Map();
  }
  const existing = globalForDb.__bobPublicDb.get(dbPath);
  if (existing) {
    return existing;
  }
  const db = new DatabaseSync(dbPath, { readOnly: true });
  db.exec("PRAGMA busy_timeout = 5000;");
  globalForDb.__bobPublicDb.set(dbPath, db);
  return db;
}

export interface KatalogUnit {
  id: number;
  merek_tipe: string;
  tahun: number | null;
  kilometer: number | null;
  lokasi: string;
  lokasi_kode: string;
  is_priority: boolean;
  foto: string;
  kategori_label: string;
}

function pickUnitPhoto(merekTipe: string, index: number): string {
  const s = merekTipe.toLowerCase();
  if (s.includes("mercedes") || s.includes("amg") || s.includes("c200")) {
    return assetPath("/media/unit-amg.jpg");
  }
  if (s.includes("porsche") || s.includes("boxster") || s.includes("slk")) {
    return assetPath("/media/unit-slk.jpg");
  }
  if (s.includes("bmw") || s.includes("lexus") || s.includes("gle")) {
    return assetPath("/media/unit-gle.jpg");
  }
  if (s.includes("alphard")) {
    return assetPath("/media/unit-alphard.jpg");
  }
  if (s.includes("tiguan") || s.includes("vw") || s.includes("volkswagen")) {
    return assetPath("/media/unit-tiguan.jpg");
  }
  const fallbacks = [
    "/media/unit-amg.jpg",
    "/media/unit-slk.jpg",
    "/media/unit-gle.jpg",
    "/media/showroom-gallery.jpg",
  ];
  return assetPath(fallbacks[index % fallbacks.length]);
}

function inferCategory(merekTipe: string): string {
  const s = merekTipe.toLowerCase();
  if (s.includes("porsche") || s.includes("boxster") || s.includes("ferrari") || s.includes("slk")) {
    return "Sport & Kolektor";
  }
  if (s.includes("bmw") || s.includes("mercedes") || s.includes("audi") || s.includes("vw")) {
    return "Eropa Premium";
  }
  if (s.includes("lexus") || s.includes("alphard")) {
    return "Executive & Luxury";
  }
  return "Kurasi Terpilih";
}

/**
 * Mengambil daftar unit tersedia untuk katalog publik.
 * Sengaja TIDAK mengambil harga_jual, modal, laba, mitra, atau kode internal (Keputusan #2 & D-32).
 */
export function listKatalogTersedia(filter?: {
  q?: string;
  lokasi?: string;
}): KatalogUnit[] {
  const db = getPublicDb();
  const rows = db
    .prepare(
      `SELECT vs.id,
              vs.merek_tipe,
              vs.tahun,
              vs.kilometer,
              vs.is_priority,
              COALESCE(l.nama, 'Bandung') AS lokasi,
              COALESCE(l.kode, 'TAMBLONG') AS lokasi_kode
       FROM vehicle_stocks vs
       LEFT JOIN locations l ON l.id = vs.location_id
       WHERE vs.status = 'tersedia'
       ORDER BY vs.is_priority DESC, COALESCE(vs.priority_rank, 999) ASC, vs.tahun DESC, vs.id DESC`
    )
    .all() as Array<{
    id: number;
    merek_tipe: string;
    tahun: number | null;
    kilometer: number | null;
    is_priority: number;
    lokasi: string;
    lokasi_kode: string;
  }>;

  const q = (filter?.q ?? "").trim().toLowerCase();
  const lokasi = (filter?.lokasi ?? "").trim().toUpperCase();

  return rows
    .filter((r) => {
      if (q && !r.merek_tipe.toLowerCase().includes(q) && !String(r.tahun ?? "").includes(q)) {
        return false;
      }
      if (lokasi && lokasi !== "SEMUA" && r.lokasi_kode.toUpperCase() !== lokasi) {
        return false;
      }
      return true;
    })
    .map((r, idx) => ({
      id: r.id,
      merek_tipe: r.merek_tipe,
      tahun: r.tahun,
      kilometer: r.kilometer,
      lokasi: r.lokasi,
      lokasi_kode: r.lokasi_kode,
      is_priority: Boolean(r.is_priority),
      foto: pickUnitPhoto(r.merek_tipe, idx),
      kategori_label: inferCategory(r.merek_tipe),
    }));
}
