import { NextRequest, NextResponse } from "next/server";
import { getDb, matchLast4Phone, normalizePlat, todayWibIso } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const platRaw = String(body.nomor_polisi ?? "").trim();
    const hp4 = String(body.hp4 ?? "").replace(/\D/g, "");
    const targetPlat = normalizePlat(platRaw);

    if (!targetPlat || hp4.length !== 4) {
      return NextResponse.json(
        { error: "Masukkan plat nomor kendaraan dan 4 digit terakhir nomor HP Anda." },
        { status: 400 }
      );
    }

    const db = getDb();
    const rows = db
      .prepare(
        `SELECT wo.id, wo.nomor_wo, wo.status, wo.keluhan_awal,
                wo.tanggal_mulai_garansi, wo.garansi_hari, wo.tanggal_berakhir_garansi,
                wo.cakupan_garansi, wo.syarat_garansi, wo.ditutup_pada, wo.diserahkan_pada,
                sv.nomor_polisi, sv.merek_tipe, sv.tahun,
                c.nama AS nama_pelanggan, c.telepon AS telepon_pelanggan
         FROM work_orders wo
         JOIN service_vehicles sv ON sv.id = wo.service_vehicle_id
         LEFT JOIN customers c ON c.id = COALESCE(wo.customer_id, sv.customer_id)
         WHERE wo.sumber = 'pelanggan_luar'
           AND wo.status IN ('selesai', 'diserahkan')
           AND UPPER(REPLACE(REPLACE(REPLACE(REPLACE(sv.nomor_polisi, ' ', ''), '-', ''), '.', ''), '/', '')) = ?
         ORDER BY wo.id DESC`
      )
      .all(targetPlat) as Array<Record<string, unknown>>;

    const matched = rows.filter((row) => {
      const plat = normalizePlat(String(row.nomor_polisi ?? ""));
      return plat === targetPlat && matchLast4Phone(String(row.telepon_pelanggan ?? ""), hp4);
    });

    if (matched.length === 0) {
      return NextResponse.json(
        {
          error:
            "Belum ditemukan riwayat servis selesai dengan garansi untuk plat nomor dan 4 digit HP tersebut.",
        },
        { status: 404 }
      );
    }

    const itemStmt = db.prepare(
      `SELECT id, uraian, status_kerja
       FROM work_order_items
       WHERE work_order_id = ? AND status_persetujuan = 'disetujui'
       ORDER BY id ASC`
    );

    const claimStmt = db.prepare(
      `SELECT id, tanggal_klaim, uraian_keluhan, keputusan, catatan, created_at
       FROM warranty_claims
       WHERE work_order_asal_id = ?
       ORDER BY id DESC`
    );

    const todayWib = todayWibIso();
    const todayMs = new Date(`${todayWib}T00:00:00Z`).getTime();

    const warranties = matched.map((wo) => {
      const statusWo = String(wo.status ?? "");
      const garansiHari = wo.garansi_hari != null ? Number(wo.garansi_hari) : 14;
      const akhir = wo.tanggal_berakhir_garansi ? String(wo.tanggal_berakhir_garansi).slice(0, 10) : null;
      const mulai = wo.tanggal_mulai_garansi ? String(wo.tanggal_mulai_garansi).slice(0, 10) : null;
      const sudahDiserahkan = statusWo === "diserahkan";
      const tanpaGaransi = garansiHari <= 0 || !akhir;

      let sisaHari = 0;
      if (!tanpaGaransi && akhir) {
        const endMs = new Date(`${akhir}T00:00:00Z`).getTime();
        sisaHari = Math.ceil((endMs - todayMs) / (1000 * 60 * 60 * 24));
      }

      const aktif = sudahDiserahkan && !tanpaGaransi && sisaHari >= 0;
      const statusGaransi: "menunggu_serah_terima" | "tanpa_garansi" | "aktif" | "kedaluwarsa" =
        !sudahDiserahkan
          ? "menunggu_serah_terima"
          : tanpaGaransi
            ? "tanpa_garansi"
            : aktif
              ? "aktif"
              : "kedaluwarsa";

      const items = itemStmt.all(Number(wo.id)) as Array<{
        id: number;
        uraian: string;
        status_kerja: string;
      }>;
      const claims = claimStmt.all(Number(wo.id)) as Array<Record<string, unknown>>;
      const adaKlaimMenunggu = claims.some((cl) => String(cl.keputusan) === "menunggu");

      return {
        work_order_id: Number(wo.id),
        nomor_wo: String(wo.nomor_wo),
        status_wo: statusWo,
        status_garansi: statusGaransi,
        bisa_klaim: aktif && !adaKlaimMenunggu,
        ada_klaim_menunggu: adaKlaimMenunggu,
        nomor_polisi: String(wo.nomor_polisi),
        merek_tipe: String(wo.merek_tipe),
        tahun: wo.tahun != null ? Number(wo.tahun) : null,
        nama_pelanggan: String(wo.nama_pelanggan ?? "Pelanggan"),
        garansi_hari: garansiHari,
        tanggal_mulai_garansi: mulai,
        tanggal_berakhir_garansi: akhir,
        cakupan_garansi: String(wo.cakupan_garansi ?? "Jasa Mekanik & Spare Part"),
        syarat_garansi: wo.syarat_garansi
          ? String(wo.syarat_garansi)
          : "Berlaku untuk pekerjaan dan komponen yang tertera pada nota servis resmi sejak kendaraan diserahkan.",
        aktif,
        sisa_hari: sisaHari,
        items,
        claims: claims.map((cl) => ({
          id: Number(cl.id),
          tanggal_klaim: String(cl.tanggal_klaim),
          uraian_keluhan: String(cl.uraian_keluhan),
          keputusan: String(cl.keputusan),
          catatan: cl.catatan ? String(cl.catatan) : null,
        })),
      };
    });

    return NextResponse.json({ warranties });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memeriksa garansi";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
