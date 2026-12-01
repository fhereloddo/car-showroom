import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { CATEGORY_DETAILS } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export function GET() {
  try {
    const db = getDb();
    const rows = db
      .prepare("SELECT id, kode, nama FROM service_categories ORDER BY id ASC")
      .all() as Array<{ id: number; kode: string; nama: string }>;

    const items = rows.map((r) => ({
      ...r,
      deskripsi:
        CATEGORY_DETAILS[r.kode]?.sub ??
        "Penanganan khusus sesuai standar pabrikan oleh mekanik spesialis kami.",
      estimasi_waktu: CATEGORY_DETAILS[r.kode]?.estimasi ?? "Sesuai pemeriksaan",
    }));

    return NextResponse.json({ total: items.length, items });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memuat daftar layanan";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
