import { NextRequest, NextResponse } from "next/server";
import { getDb, matchLast4Phone, normalizePlat } from "@/lib/db";
import { BOOKING_STATUS_LABEL, WO_STATUS_LABEL } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const platRaw = String(body.nomor_polisi ?? "").trim();
    const hp4Raw = String(body.hp4 ?? "").trim();

    const targetPlat = normalizePlat(platRaw);
    const hp4 = hp4Raw.replace(/\D/g, "");

    if (!targetPlat || hp4.length !== 4) {
      return NextResponse.json(
        { error: "Masukkan plat nomor kendaraan dan tepat 4 digit terakhir nomor HP Anda." },
        { status: 400 }
      );
    }

    const db = getDb();

    // 1. Cari work order kendaraan pelanggan dengan filter plat langsung di SQL (hindari full-table scan)
    const woRows = db
      .prepare(
        `SELECT wo.id, wo.nomor_wo, wo.status, wo.odometer_masuk, wo.keluhan_awal,
                wo.total_disetujui, wo.total_dp, wo.sisa_tagihan,
                wo.tanggal_mulai_garansi, wo.garansi_hari, wo.tanggal_berakhir_garansi,
                wo.cakupan_garansi, wo.created_at, wo.updated_at, wo.ditutup_pada, wo.diserahkan_pada,
                sv.nomor_polisi, sv.merek_tipe, sv.tahun,
                c.nama AS nama_pelanggan, c.telepon AS telepon_pelanggan
         FROM work_orders wo
         JOIN service_vehicles sv ON sv.id = wo.service_vehicle_id
         LEFT JOIN customers c ON c.id = COALESCE(wo.customer_id, sv.customer_id)
         WHERE wo.sumber = 'pelanggan_luar'
           AND UPPER(REPLACE(REPLACE(REPLACE(REPLACE(sv.nomor_polisi, ' ', ''), '-', ''), '.', ''), '/', '')) = ?
         ORDER BY wo.id DESC`
      )
      .all(targetPlat) as Array<Record<string, unknown>>;

    const matchedWos = woRows.filter((row) => {
      const plat = normalizePlat(String(row.nomor_polisi ?? ""));
      return plat === targetPlat && matchLast4Phone(String(row.telepon_pelanggan ?? ""), hp4);
    });

    const itemStmt = db.prepare(
      `SELECT woi.id, woi.uraian, woi.harga_jasa, woi.harga_part_estimasi,
              woi.status_harga, woi.status_persetujuan, woi.alasan_penolakan,
              woi.status_kerja, woi.waktu_mulai, woi.waktu_selesai,
              sc.nama AS kategori_nama,
              m.nama AS mekanik_nama
       FROM work_order_items woi
       LEFT JOIN service_categories sc ON sc.id = woi.service_category_id
       LEFT JOIN mechanics m ON m.id = woi.mechanic_id
       WHERE woi.work_order_id = ?
       ORDER BY woi.id ASC`
    );

    const workOrders = matchedWos.map((wo) => {
      const items = itemStmt.all(Number(wo.id)) as Array<Record<string, unknown>>;
      const status = String(wo.status ?? "registrasi");
      const canApprove = !["selesai", "diserahkan", "batal"].includes(status);
      return {
        id: Number(wo.id),
        nomor_wo: String(wo.nomor_wo),
        status,
        status_label: WO_STATUS_LABEL[status] ?? status,
        dapat_persetujuan: canApprove,
        nomor_polisi: String(wo.nomor_polisi),
        merek_tipe: String(wo.merek_tipe),
        tahun: wo.tahun != null ? Number(wo.tahun) : null,
        nama_pelanggan: String(wo.nama_pelanggan ?? "Pelanggan"),
        odometer_masuk: Number(wo.odometer_masuk ?? 0),
        keluhan_awal: String(wo.keluhan_awal ?? "").replace(/^\[SYNTHETIC\]\s*/i, ""),
        total_disetujui: Number(wo.total_disetujui ?? 0),
        total_dp: Number(wo.total_dp ?? 0),
        sisa_tagihan: Number(wo.sisa_tagihan ?? 0),
        created_at: String(wo.created_at ?? ""),
        updated_at: String(wo.updated_at ?? ""),
        ditutup_pada: wo.ditutup_pada ? String(wo.ditutup_pada) : null,
        diserahkan_pada: wo.diserahkan_pada ? String(wo.diserahkan_pada) : null,
        items: items.map((it) => ({
          id: Number(it.id),
          uraian: String(it.uraian),
          kategori_nama: String(it.kategori_nama ?? "Umum"),
          harga_jasa: Number(it.harga_jasa ?? 0),
          harga_part_estimasi:
            it.harga_part_estimasi != null ? Number(it.harga_part_estimasi) : null,
          subtotal:
            Number(it.harga_jasa ?? 0) +
            (it.harga_part_estimasi != null ? Number(it.harga_part_estimasi) : 0),
          status_harga: String(it.status_harga ?? "diketahui"),
          status_persetujuan: String(it.status_persetujuan ?? "menunggu"),
          alasan_penolakan: it.alasan_penolakan ? String(it.alasan_penolakan) : null,
          status_kerja: String(it.status_kerja ?? "antre"),
          mekanik_nama: it.mekanik_nama ? String(it.mekanik_nama) : null,
        })),
      };
    });

    // 2. Cari juga booking online aktif dengan filter plat langsung di SQL
    const bookingRows = db
      .prepare(
        `SELECT sb.id, sb.kode_booking, sb.nama_pelanggan, sb.telepon, sb.nomor_polisi,
                sb.merek_tipe, sb.tahun, sb.tanggal_kunjungan, sb.jam_kunjungan,
                sb.keluhan, sb.status, sb.work_order_id, sb.created_at,
                sc.nama AS kategori_nama
         FROM service_bookings sb
         LEFT JOIN service_categories sc ON sc.id = sb.service_category_id
         WHERE UPPER(REPLACE(REPLACE(REPLACE(REPLACE(sb.nomor_polisi, ' ', ''), '-', ''), '.', ''), '/', '')) = ?
         ORDER BY sb.id DESC`
      )
      .all(targetPlat) as Array<Record<string, unknown>>;

    const bookings = bookingRows
      .filter((b) => {
        const plat = normalizePlat(String(b.nomor_polisi ?? ""));
        return plat === targetPlat && matchLast4Phone(String(b.telepon ?? ""), hp4);
      })
      .map((b) => ({
        id: Number(b.id),
        kode_booking: String(b.kode_booking),
        nama_pelanggan: String(b.nama_pelanggan),
        nomor_polisi: String(b.nomor_polisi),
        merek_tipe: String(b.merek_tipe),
        tahun: b.tahun != null ? Number(b.tahun) : null,
        kategori_nama: b.kategori_nama ? String(b.kategori_nama) : null,
        tanggal_kunjungan: String(b.tanggal_kunjungan),
        jam_kunjungan: String(b.jam_kunjungan),
        keluhan: String(b.keluhan),
        status: String(b.status),
        status_label: BOOKING_STATUS_LABEL[String(b.status)] ?? String(b.status),
        work_order_id: b.work_order_id != null ? Number(b.work_order_id) : null,
      }));

    if (workOrders.length === 0 && bookings.length === 0) {
      return NextResponse.json(
        {
          error:
            "Data kendaraan tidak ditemukan. Pastikan plat nomor dan 4 digit terakhir nomor HP sudah sesuai dengan yang terdaftar di bengkel.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      work_orders: workOrders,
      bookings,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memeriksa status servis";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
