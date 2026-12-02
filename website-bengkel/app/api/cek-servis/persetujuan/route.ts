import { NextRequest, NextResponse } from "next/server";
import { getDb, matchLast4Phone, normalizePlat, withTransaction } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const platRaw = String(body.nomor_polisi ?? "").trim();
    const hp4 = String(body.hp4 ?? "").replace(/\D/g, "");
    const workOrderId = Number(body.work_order_id);
    const itemId = Number(body.item_id);
    const keputusan = String(body.keputusan ?? "").trim().toLowerCase();
    const alasanPenolakanRaw = String(body.alasan_penolakan ?? "").trim();

    if (
      !platRaw ||
      hp4.length !== 4 ||
      !Number.isInteger(workOrderId) ||
      workOrderId <= 0 ||
      !Number.isInteger(itemId) ||
      itemId <= 0 ||
      !["disetujui", "ditolak"].includes(keputusan)
    ) {
      return NextResponse.json(
        { error: "Data persetujuan tidak lengkap atau keputusan tidak valid." },
        { status: 400 }
      );
    }

    const db = getDb();
    const alasanFinal =
      keputusan === "ditolak"
        ? alasanPenolakanRaw || "Ditolak oleh pelanggan melalui portal web"
        : null;

    const out = withTransaction(db, () => {
      // Verifikasi kepemilikan & baca total_dp terbaru di dalam kunci transaksi (anti TOCTOU)
      const woRow = db
        .prepare(
          `SELECT wo.id, wo.nomor_wo, wo.status, wo.total_dp,
                  sv.nomor_polisi,
                  c.nama AS nama_pelanggan, c.telepon AS telepon_pelanggan
           FROM work_orders wo
           JOIN service_vehicles sv ON sv.id = wo.service_vehicle_id
           LEFT JOIN customers c ON c.id = COALESCE(wo.customer_id, sv.customer_id)
           WHERE wo.id = ? AND wo.sumber = 'pelanggan_luar'`
        )
        .get(workOrderId) as Record<string, unknown> | undefined;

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
      if (["selesai", "diserahkan", "batal"].includes(woStatus)) {
        return {
          status: 409 as const,
          error: "Persetujuan tidak dapat diubah karena servis sudah selesai atau dibatalkan.",
        };
      }

      const itemRow = db
        .prepare(
          `SELECT id, uraian, status_kerja
           FROM work_order_items
           WHERE id = ? AND work_order_id = ?`
        )
        .get(itemId, workOrderId) as
        | { id: number; uraian: string; status_kerja: string }
        | undefined;

      if (!itemRow) {
        return { status: 404 as const, error: "Item pekerjaan tidak ditemukan." };
      }

      if (["dikerjakan", "selesai"].includes(itemRow.status_kerja) && keputusan === "ditolak") {
        return {
          status: 409 as const,
          error:
            "Pekerjaan ini sudah mulai dikerjakan oleh mekanik sehingga tidak bisa ditolak via web. Silakan hubungi admin bengkel.",
        };
      }

      db.prepare(
        `UPDATE work_order_items
         SET status_persetujuan = ?,
             alasan_penolakan = ?,
             updated_at = datetime('now')
         WHERE id = ?`
      ).run(keputusan, alasanFinal, itemId);

      // Hitung ulang total_disetujui dan sisa_tagihan secara konsisten
      const sumRow = db
        .prepare(
          `SELECT COALESCE(SUM(harga_jasa + COALESCE(harga_part_estimasi, 0)), 0) AS total
           FROM work_order_items
           WHERE work_order_id = ? AND status_persetujuan = 'disetujui'`
        )
        .get(workOrderId) as { total: number };

      const totalDisetujui = Number(sumRow?.total ?? 0);
      const totalDp = Number(woRow.total_dp ?? 0);
      const sisaTagihan = Math.max(0, totalDisetujui - totalDp);

      db.prepare(
        `UPDATE work_orders
         SET total_disetujui = ?,
             sisa_tagihan = ?,
             updated_at = datetime('now')
         WHERE id = ?`
      ).run(totalDisetujui, sisaTagihan, workOrderId);

      db.prepare(
        `INSERT INTO audit_logs (entitas, entitas_id, aksi, pelaku_id, peran_pelaku, ringkasan)
         VALUES ('work_order_items', ?, 'persetujuan_pelanggan_web', NULL, 'pelanggan_publik', ?)`
      ).run(
        itemId,
        `Pelanggan (${String(woRow.nama_pelanggan ?? "Pemilik")} · ${String(woRow.nomor_polisi)}) menetapkan '${keputusan}' pada "${itemRow.uraian}" (${String(woRow.nomor_wo)})${alasanFinal ? ` — ${alasanFinal}` : ""}`
      );

      return {
        status: 200 as const,
        data: {
          item_id: itemId,
          status_persetujuan: keputusan,
          alasan_penolakan: alasanFinal,
          total_disetujui: totalDisetujui,
          total_dp: totalDp,
          sisa_tagihan: sisaTagihan,
        },
      };
    });

    if (out.status !== 200) {
      return NextResponse.json({ error: out.error }, { status: out.status });
    }

    return NextResponse.json({ ok: true, ...out.data });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal menyimpan persetujuan";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
