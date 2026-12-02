import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb, isValidIsoDate, matchLast4Phone, withTransaction } from "@/lib/db";
import { buildBookingWhatsappUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  try {
    const kode = (request.nextUrl.searchParams.get("kode") ?? "").trim().toUpperCase();
    const hp4 = (request.nextUrl.searchParams.get("hp4") ?? "").replace(/\D/g, "");
    if (!kode || hp4.length !== 4) {
      return NextResponse.json(
        { error: "Parameter kode booking dan 4 digit terakhir nomor HP wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const row = db
      .prepare(
        `SELECT sb.id, sb.kode_booking, sb.nama_pelanggan, sb.telepon, sb.nomor_polisi,
                sb.merek_tipe, sb.tahun, sb.tanggal_kunjungan, sb.jam_kunjungan,
                sb.keluhan, sb.status, sb.work_order_id, sb.created_at,
                sc.nama AS kategori_nama,
                wo.nomor_wo
         FROM service_bookings sb
         LEFT JOIN service_categories sc ON sc.id = sb.service_category_id
         LEFT JOIN work_orders wo ON wo.id = sb.work_order_id
         WHERE UPPER(sb.kode_booking) = ?`
      )
      .get(kode) as Record<string, unknown> | undefined;

    if (!row || !matchLast4Phone(String(row.telepon ?? ""), hp4)) {
      return NextResponse.json({ error: "Kode booking atau 4 digit HP tidak cocok." }, { status: 404 });
    }

    const { telepon: _hiddenPhone, ...safeBooking } = row;
    void _hiddenPhone;
    return NextResponse.json({ booking: safeBooking });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal mencari booking";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const namaPelanggan = String(body.nama_pelanggan ?? "").trim();
    const telepon = String(body.telepon ?? "").trim();
    const nomorPolisi = String(body.nomor_polisi ?? "").trim().toUpperCase();
    const merekTipe = String(body.merek_tipe ?? "").trim();
    const tahunRaw =
      body.tahun !== undefined && body.tahun !== null && String(body.tahun).trim() !== ""
        ? Number(body.tahun)
        : null;
    const categoryIdRaw =
      body.service_category_id !== undefined &&
      body.service_category_id !== null &&
      String(body.service_category_id).trim() !== ""
        ? Number(body.service_category_id)
        : null;
    const tanggalKunjungan = String(body.tanggal_kunjungan ?? "").trim();
    const jamKunjungan = String(body.jam_kunjungan ?? "pagi").trim().toLowerCase();
    const keluhan = String(body.keluhan ?? "").trim();

    if (!namaPelanggan || !telepon || !nomorPolisi || !merekTipe || !tanggalKunjungan || !keluhan) {
      return NextResponse.json(
        { error: "Mohon lengkapi nama, nomor HP, plat nomor, merek/tipe, tanggal, dan keluhan." },
        { status: 400 }
      );
    }

    if (!isValidIsoDate(tanggalKunjungan)) {
      return NextResponse.json(
        { error: "Format tanggal kunjungan tidak valid (wajib YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    if (telepon.replace(/\D/g, "").length < 8) {
      return NextResponse.json(
        { error: "Nomor HP/WhatsApp minimal 8 digit angka." },
        { status: 400 }
      );
    }

    if (!["pagi", "siang", "sore"].includes(jamKunjungan)) {
      return NextResponse.json(
        { error: "Pilihan waktu kunjungan harus pagi, siang, atau sore." },
        { status: 400 }
      );
    }

    if (tahunRaw !== null && (!Number.isInteger(tahunRaw) || tahunRaw < 1960 || tahunRaw > 2030)) {
      return NextResponse.json({ error: "Tahun kendaraan tidak valid." }, { status: 400 });
    }

    const db = getDb();
    const datePart = tanggalKunjungan.replace(/-/g, "");
    const created = withTransaction(db, () => {
      let bookingId = 0;
      let kodeBooking = "";

      for (let attempt = 0; attempt < 5; attempt++) {
        const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
        kodeBooking = `BK-${datePart}-${suffix}`;
        try {
          const res = db
            .prepare(
              `INSERT INTO service_bookings (
                 kode_booking, nama_pelanggan, telepon, nomor_polisi, merek_tipe, tahun,
                 service_category_id, tanggal_kunjungan, jam_kunjungan, keluhan, status
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'menunggu')`
            )
            .run(
              kodeBooking,
              namaPelanggan,
              telepon,
              nomorPolisi,
              merekTipe,
              tahunRaw,
              categoryIdRaw,
              tanggalKunjungan,
              jamKunjungan,
              keluhan
            );
          bookingId = Number(res.lastInsertRowid);
          break;
        } catch (err) {
          const msg = err instanceof Error ? err.message : "";
          if (!msg.includes("UNIQUE") || attempt === 4) throw err;
        }
      }

      db.prepare(
        `INSERT INTO audit_logs (entitas, entitas_id, aksi, pelaku_id, peran_pelaku, ringkasan)
         VALUES ('service_bookings', ?, 'booking_online_dibuat', NULL, 'pelanggan_publik', ?)`
      ).run(
        bookingId,
        `Booking online ${kodeBooking} untuk ${merekTipe} (${nomorPolisi}) tanggal ${tanggalKunjungan} (${jamKunjungan})`
      );

      return {
        id: bookingId,
        kode_booking: kodeBooking,
        nama_pelanggan: namaPelanggan,
        nomor_polisi: nomorPolisi,
        merek_tipe: merekTipe,
        tahun: tahunRaw,
        tanggal_kunjungan: tanggalKunjungan,
        jam_kunjungan: jamKunjungan,
        status: "menunggu",
      };
    });

    const whatsappUrl = buildBookingWhatsappUrl({
      kode: created.kode_booking,
      nama: created.nama_pelanggan,
      merekTipe: created.merek_tipe,
      nomorPolisi: created.nomor_polisi,
      tanggal: created.tanggal_kunjungan,
      jam: created.jam_kunjungan,
    });

    return NextResponse.json(
      {
        booking: created,
        whatsapp_url: whatsappUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal menyimpan booking";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
