import { NextRequest, NextResponse } from "next/server";
import { getDb, matchLast4Phone, normalizePlat, todayWibIso, withTransaction } from "@/lib/db";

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
      workOrderAsalId <= 0 ||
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
    const todayWib = todayWibIso();

    const outcome = withTransaction(db, () => {
      const woRow = db
        .prepare(
          `SELECT wo.id, wo.nomor_wo, wo.status, wo.garansi_hari, wo.tanggal_berakhir_garansi,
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
        return {
          status: 403 as const,
          error: "Verifikasi kepemilikan gagal. Plat nomor atau 4 digit HP tidak cocok.",
        };
      }

      const woStatus = String(woRow.status ?? "");
      if (woStatus !== "diserahkan") {
        return {
          status: 409 as const,
          error:
            woStatus === "selesai"
              ? "Garansi mulai berlaku setelah kendaraan diserahkan kepada pelanggan."
              : "Klaim garansi hanya dapat diajukan setelah servis selesai dan kendaraan diserahkan.",
        };
      }

      const garansiHari = woRow.garansi_hari != null ? Number(woRow.garansi_hari) : 0;
      const tanggalBerakhir = woRow.tanggal_berakhir_garansi
        ? String(woRow.tanggal_berakhir_garansi).slice(0, 10)
        : null;

      if (garansiHari <= 0 || !tanggalBerakhir) {
        return {
          status: 409 as const,
          error: "Nota servis ini tidak memiliki masa garansi aktif.",
        };
      }

      if (tanggalBerakhir < todayWib) {
        return {
          status: 409 as const,
          error: `Masa garansi untuk nota ${String(woRow.nomor_wo)} telah berakhir pada ${tanggalBerakhir}.`,
        };
      }

      const pendingClaim = db
        .prepare(
          `SELECT id FROM warranty_claims
           WHERE work_order_asal_id = ? AND keputusan = 'menunggu'
           LIMIT 1`
        )
        .get(workOrderAsalId) as { id: number } | undefined;

      if (pendingClaim) {
        return {
          status: 409 as const,
          error: "Masih ada pengajuan klaim garansi yang sedang menunggu pemeriksaan bengkel untuk nota ini.",
        };
      }

      const res = db
        .prepare(
          `INSERT INTO warranty_claims (
             work_order_asal_id, tanggal_klaim, uraian_keluhan, keputusan, catatan
           ) VALUES (?, ?, ?, 'menunggu', 'Diajukan oleh pelanggan melalui portal web')`
        )
        .run(workOrderAsalId, todayWib, uraianKeluhan);

      const claimId = Number(res.lastInsertRowid);
      db.prepare(
        `INSERT INTO audit_logs (entitas, entitas_id, aksi, pelaku_id, peran_pelaku, ringkasan)
         VALUES ('warranty_claims', ?, 'klaim_garansi_web', NULL, 'pelanggan_publik', ?)`
      ).run(
        claimId,
        `Klaim garansi diajukan pelanggan (${String(woRow.nama_pelanggan ?? "Pemilik")} · ${String(woRow.nomor_polisi)}) untuk ${String(woRow.nomor_wo)}: ${uraianKeluhan}`
      );

      const claim = db
        .prepare(
          `SELECT id, tanggal_klaim, uraian_keluhan, keputusan, catatan
           FROM warranty_claims WHERE id = ?`
        )
        .get(claimId) as Record<string, unknown>;

      return { status: 201 as const, claim };
    });

    if (outcome.status !== 201) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }

    return NextResponse.json({ ok: true, claim: outcome.claim }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal mengajukan klaim garansi";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
