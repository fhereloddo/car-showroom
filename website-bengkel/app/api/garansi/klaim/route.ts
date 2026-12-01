import { NextRequest, NextResponse } from "next/server";
import { getDb, matchLast4Phone, normalizePlat, withTransaction } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const platRaw = String(body.nomor_polisi ?? "").trim();
    const hp4 = String(body.hp4 ?? "").replace(/\D/g, "");
    const workOrderAsalId = Number(body.work_order_asal_id);
    const uraianKeluhan = String(body.uraian_keluhan ?? "").trim();

    if (
      !platRaw ||
      hp4.length !== 4 ||
      !Number.isInteger(workOrderAsalId) ||
      uraianKeluhan.length < 6
    ) {
      return NextResponse.json(
        {
          error:
            "Mohon lengkapi verifikasi kendaraan serta uraian keluhan klaim garansi (minimal 6 karakter).",
        },
        { status: 400 }
      );
    }

    const db = getDb();
    const woRow = db
      .prepare(
        `SELECT wo.id, wo.nomor_wo, wo.status,
                sv.nomor_polisi,
                c.nama AS nama_pelanggan, c.telepon AS telepon_pelanggan
         FROM work_orders wo
         JOIN service_vehicles sv ON sv.id = wo.service_vehicle_id
         LEFT JOIN customers c ON c.id = COALESCE(wo.customer_id, sv.customer_id)
         WHERE wo.id = ? AND wo.sumber = 'pelanggan_luar'`
      )
      .get(workOrderAsalId) as Record<string, unknown> | undefined;

    if (
      !woRow ||
      normalizePlat(String(woRow.nomor_polisi ?? "")) !== normalizePlat(platRaw) ||
      !matchLast4Phone(String(woRow.telepon_pelanggan ?? ""), hp4)
    ) {
      return NextResponse.json(
        { error: "Verifikasi kepemilikan gagal. Plat nomor atau 4 digit HP tidak cocok." },
        { status: 403 }
      );
    }

    const created = withTransaction(db, () => {
      const res = db
        .prepare(
          `INSERT INTO warranty_claims (
             work_order_asal_id, uraian_keluhan, keputusan, catatan
           ) VALUES (?, ?, 'menunggu', 'Diajukan oleh pelanggan melalui portal web')`
        )
        .run(workOrderAsalId, uraianKeluhan);

      const claimId = Number(res.lastInsertRowid);
      db.prepare(
        `INSERT INTO audit_logs (entitas, entitas_id, aksi, pelaku_id, peran_pelaku, ringkasan)
         VALUES ('warranty_claims', ?, 'klaim_garansi_web', NULL, 'pelanggan_publik', ?)`
      ).run(
        claimId,
        `Klaim garansi diajukan pelanggan (${String(woRow.nama_pelanggan ?? "Pemilik")} · ${String(woRow.nomor_polisi)}) untuk ${String(woRow.nomor_wo)}: ${uraianKeluhan}`
      );

      return db
        .prepare(
          `SELECT id, tanggal_klaim, uraian_keluhan, keputusan, catatan
           FROM warranty_claims WHERE id = ?`
        )
        .get(claimId) as Record<string, unknown>;
    });

    return NextResponse.json({ ok: true, claim: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal mengajukan klaim garansi";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
