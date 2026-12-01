"use client";

import { BENGKEL_CONFIG, BOOKING_STATUS_LABEL, WO_STATUS_LABEL } from "@/lib/site-config";

const STORAGE_KEY = "bob_bengkel_static_demo_v1";

export interface DemoWoItem {
  id: number;
  uraian: string;
  kategori_nama: string;
  harga_jasa: number;
  harga_part_estimasi: number | null;
  subtotal: number;
  status_harga: string;
  status_persetujuan: string;
  alasan_penolakan: string | null;
  status_kerja: string;
  mekanik_nama: string | null;
}

export interface DemoWorkOrder {
  id: number;
  nomor_wo: string;
  status: string;
  status_label: string;
  dapat_persetujuan: boolean;
  nomor_polisi: string;
  merek_tipe: string;
  tahun: number | null;
  nama_pelanggan: string;
  hp4: string;
  odometer_masuk: number;
  keluhan_awal: string;
  total_disetujui: number;
  total_dp: number;
  sisa_tagihan: number;
  created_at: string;
  items: DemoWoItem[];
}

export interface DemoBooking {
  id: number;
  kode_booking: string;
  nama_pelanggan: string;
  telepon: string;
  hp4: string;
  nomor_polisi: string;
  merek_tipe: string;
  tahun: number | null;
  kategori_nama: string | null;
  tanggal_kunjungan: string;
  jam_kunjungan: string;
  keluhan: string;
  status: string;
  status_label: string;
}

export interface DemoWarrantyClaim {
  id: number;
  tanggal_klaim: string;
  uraian_keluhan: string;
  keputusan: string;
  catatan: string | null;
}

export interface DemoWarranty {
  work_order_id: number;
  nomor_wo: string;
  nomor_polisi: string;
  merek_tipe: string;
  tahun: number | null;
  nama_pelanggan: string;
  hp4: string;
  garansi_hari: number;
  tanggal_mulai_garansi: string | null;
  tanggal_berakhir_garansi: string | null;
  cakupan_garansi: string;
  syarat_garansi: string;
  aktif: boolean;
  sisa_hari: number;
  items: Array<{ id: number; uraian: string; status_kerja: string }>;
  claims: DemoWarrantyClaim[];
}

interface DemoState {
  workOrders: DemoWorkOrder[];
  bookings: DemoBooking[];
  warranties: DemoWarranty[];
}

function isoOffset(days: number): string {
  const d = new Date(Date.now() + days * 86400 * 1000);
  return d.toISOString().slice(0, 10);
}

function normPlat(v: string): string {
  return v.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

function digits(v: string): string {
  return v.replace(/\D/g, "");
}

function createInitialState(): DemoState {
  const tglMulai = isoOffset(-5);
  const tglAkhir = isoOffset(25);
  return {
    workOrders: [
      {
        id: 101,
        nomor_wo: "WO-2026-005",
        status: "menunggu_dp",
        status_label: WO_STATUS_LABEL.menunggu_dp,
        dapat_persetujuan: true,
        nomor_polisi: "D 887 SNT",
        merek_tipe: "Mercedes-Benz C250 AMG",
        tahun: 2019,
        nama_pelanggan: "Sinta Maharani",
        hp4: "0202",
        odometer_masuk: 63400,
        keluhan_awal:
          "Transmisi kadang menyentak saat perpindahan rendah dan indikator check engine menyala",
        total_disetujui: 2400000,
        total_dp: 0,
        sisa_tagihan: 2400000,
        created_at: `${isoOffset(-2)} 10:30:00`,
        items: [
          {
            id: 501,
            uraian: "Pemindaian ECU Mercedes STAR & kalibrasi sensor oksigen",
            kategori_nama: "Kelistrikan & ECU",
            harga_jasa: 850000,
            harga_part_estimasi: 1550000,
            subtotal: 2400000,
            status_harga: "diketahui",
            status_persetujuan: "disetujui",
            alasan_penolakan: null,
            status_kerja: "antre",
            mekanik_nama: "Pak Joko",
          },
          {
            id: 502,
            uraian: "Penggantian oli transmisi 7G-Tronic & filter kit OEM",
            kategori_nama: "Overhaul Transmisi/Mesin",
            harga_jasa: 950000,
            harga_part_estimasi: 2650000,
            subtotal: 3600000,
            status_harga: "diketahui",
            status_persetujuan: "menunggu",
            alasan_penolakan: null,
            status_kerja: "antre",
            mekanik_nama: "Pak Joko",
          },
          {
            id: 503,
            uraian: "Kuras minyak rem DOT 4 & pemeriksaan kampas rem depan",
            kategori_nama: "Sistem Rem",
            harga_jasa: 450000,
            harga_part_estimasi: 350000,
            subtotal: 800000,
            status_harga: "diketahui",
            status_persetujuan: "menunggu",
            alasan_penolakan: null,
            status_kerja: "antre",
            mekanik_nama: "Pak Joko",
          },
        ],
      },
      {
        id: 102,
        nomor_wo: "WO-2026-001",
        status: "selesai",
        status_label: WO_STATUS_LABEL.selesai,
        dapat_persetujuan: false,
        nomor_polisi: "D 1104 HND",
        merek_tipe: "Toyota Alphard 2.5 G",
        tahun: 2020,
        nama_pelanggan: "Hendra Gunawan",
        hp4: "0101",
        odometer_masuk: 52400,
        keluhan_awal: "Servis berkala 50.000 km & penggantian kampas rem depan",
        total_disetujui: 2850000,
        total_dp: 1000000,
        sisa_tagihan: 0,
        created_at: `${isoOffset(-7)} 09:15:00`,
        items: [
          {
            id: 601,
            uraian: "Servis berkala 50.000 km + oli mesin full synthetic 5W-30",
            kategori_nama: "Servis Berkala / Ringan",
            harga_jasa: 650000,
            harga_part_estimasi: 1050000,
            subtotal: 1700000,
            status_harga: "diketahui",
            status_persetujuan: "disetujui",
            alasan_penolakan: null,
            status_kerja: "selesai",
            mekanik_nama: "Pak Joko",
          },
          {
            id: 602,
            uraian: "Penggantian kampas rem depan Brembo Set",
            kategori_nama: "Sistem Rem",
            harga_jasa: 350000,
            harga_part_estimasi: 800000,
            subtotal: 1150000,
            status_harga: "diketahui",
            status_persetujuan: "disetujui",
            alasan_penolakan: null,
            status_kerja: "selesai",
            mekanik_nama: "Pak Joko",
          },
        ],
      },
    ],
    bookings: [],
    warranties: [
      {
        work_order_id: 102,
        nomor_wo: "WO-2026-001",
        nomor_polisi: "D 1104 HND",
        merek_tipe: "Toyota Alphard 2.5 G",
        tahun: 2020,
        nama_pelanggan: "Hendra Gunawan",
        hp4: "0101",
        garansi_hari: 30,
        tanggal_mulai_garansi: tglMulai,
        tanggal_berakhir_garansi: tglAkhir,
        cakupan_garansi: "Garansi jasa pengerjaan & pemasangan komponen pada item WO terkait.",
        syarat_garansi: "Berlaku 30 hari sejak tanggal serah terima selama segel tidak dibuka di luar bengkel.",
        aktif: true,
        sisa_hari: 25,
        items: [
          { id: 601, uraian: "Servis berkala 50.000 km + oli mesin full synthetic 5W-30", status_kerja: "selesai" },
          { id: 602, uraian: "Penggantian kampas rem depan Brembo Set", status_kerja: "selesai" },
        ],
        claims: [],
      },
    ],
  };
}

function loadState(): DemoState {
  if (typeof window === "undefined") return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return JSON.parse(raw) as DemoState;
  } catch {
    return createInitialState();
  }
}

function saveState(state: DemoState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // abaikan jika storage penuh
  }
}

export function demoCreateBooking(input: {
  nama_pelanggan: string;
  telepon: string;
  nomor_polisi: string;
  merek_tipe: string;
  tahun: number | null;
  kategori_nama: string | null;
  tanggal_kunjungan: string;
  jam_kunjungan: string;
  keluhan: string;
}) {
  const cleanDigits = digits(input.telepon);
  if (cleanDigits.length < 8) {
    return { ok: false as const, error: "Nomor WhatsApp minimal 8 digit angka." };
  }
  const state = loadState();
  const id = Date.now();
  const kode = `BK-DEMO-${String(id).slice(-4)}`;
  const booking: DemoBooking = {
    id,
    kode_booking: kode,
    nama_pelanggan: input.nama_pelanggan.trim(),
    telepon: input.telepon.trim(),
    hp4: cleanDigits.slice(-4),
    nomor_polisi: input.nomor_polisi.trim().toUpperCase(),
    merek_tipe: input.merek_tipe.trim(),
    tahun: input.tahun,
    kategori_nama: input.kategori_nama,
    tanggal_kunjungan: input.tanggal_kunjungan,
    jam_kunjungan: input.jam_kunjungan,
    keluhan: input.keluhan.trim(),
    status: "menunggu",
    status_label: BOOKING_STATUS_LABEL.menunggu,
  };
  state.bookings.unshift(booking);
  saveState(state);

  const pesan = `Halo Bengkel Bandung Oto Butik, saya baru mengajukan booking servis (${kode}) untuk ${booking.merek_tipe} (${booking.nomor_polisi}) tanggal ${booking.tanggal_kunjungan} (${booking.jam_kunjungan}).`;
  const whatsapp_url = `https://wa.me/${BENGKEL_CONFIG.whatsappNumber}?text=${encodeURIComponent(pesan)}`;
  return { ok: true as const, booking, whatsapp_url };
}

export function demoLookupServis(nomorPolisi: string, hp4: string) {
  const np = normPlat(nomorPolisi);
  const h4 = digits(hp4);
  if (!np || h4.length !== 4) {
    return { ok: false as const, error: "Masukkan plat nomor dan 4 digit terakhir nomor HP." };
  }
  const state = loadState();
  const wos = state.workOrders.filter((w) => normPlat(w.nomor_polisi) === np && w.hp4 === h4);
  const bks = state.bookings.filter((b) => normPlat(b.nomor_polisi) === np && b.hp4 === h4);
  if (wos.length === 0 && bks.length === 0) {
    return {
      ok: false as const,
      error: "Data tidak ditemukan. Untuk pratinjau demo, coba plat D 887 SNT (HP 0202) atau D 1104 HND (HP 0101).",
    };
  }
  return { ok: true as const, work_orders: wos, bookings: bks };
}

export function demoApproveItem(
  workOrderId: number,
  itemId: number,
  keputusan: "disetujui" | "ditolak",
  alasan?: string
) {
  const state = loadState();
  const wo = state.workOrders.find((w) => w.id === workOrderId);
  if (!wo) return { ok: false as const, error: "Work Order tidak ditemukan." };
  const item = wo.items.find((i) => i.id === itemId);
  if (!item) return { ok: false as const, error: "Item estimasi tidak ditemukan." };

  item.status_persetujuan = keputusan;
  item.alasan_penolakan = keputusan === "ditolak" ? (alasan?.trim() || "Ditolak pelanggan") : null;

  const totalDisetujui = wo.items
    .filter((i) => i.status_persetujuan === "disetujui")
    .reduce((acc, i) => acc + i.subtotal, 0);
  wo.total_disetujui = totalDisetujui;
  wo.sisa_tagihan = Math.max(0, totalDisetujui - wo.total_dp);
  saveState(state);

  return {
    ok: true as const,
    total_disetujui: wo.total_disetujui,
    sisa_tagihan: wo.sisa_tagihan,
    status_persetujuan: item.status_persetujuan,
    alasan_penolakan: item.alasan_penolakan,
  };
}

export function demoLookupWarranty(nomorPolisi: string, hp4: string) {
  const np = normPlat(nomorPolisi);
  const h4 = digits(hp4);
  if (!np || h4.length !== 4) {
    return { ok: false as const, error: "Masukkan plat nomor dan 4 digit terakhir nomor HP." };
  }
  const state = loadState();
  const list = state.warranties.filter((w) => normPlat(w.nomor_polisi) === np && w.hp4 === h4);
  if (list.length === 0) {
    return {
      ok: false as const,
      error: "Riwayat garansi tidak ditemukan. Untuk pratinjau demo, coba plat D 1104 HND dengan 4 digit HP 0101.",
    };
  }
  return { ok: true as const, warranties: list };
}

export function demoSubmitWarrantyClaim(workOrderId: number, uraianKeluhan: string) {
  if (!uraianKeluhan.trim()) {
    return { ok: false as const, error: "Mohon isi uraian keluhan klaim garansi." };
  }
  const state = loadState();
  const w = state.warranties.find((x) => x.work_order_id === workOrderId);
  if (!w) return { ok: false as const, error: "Data garansi tidak ditemukan." };
  const claim: DemoWarrantyClaim = {
    id: Date.now(),
    tanggal_klaim: isoOffset(0),
    uraian_keluhan: uraianKeluhan.trim(),
    keputusan: "menunggu",
    catatan: "Tercatat pada mode pratinjau statis peramban.",
  };
  w.claims.unshift(claim);
  saveState(state);
  return { ok: true as const, claim };
}
