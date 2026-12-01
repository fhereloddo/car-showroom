const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const IS_STATIC_DEMO = process.env.NEXT_PUBLIC_STATIC_DEMO === "1";

export function assetPath(src: string): string {
  if (!BASE_PATH || !src.startsWith("/")) return src;
  return `${BASE_PATH}${src}`;
}

export const BENGKEL_CONFIG = {
  brand: "Bengkel Bandung Oto Butik",
  shortBrand: "BOB BENGKEL",
  tagline: "Spesialis Perawatan & Diagnostik Mobil Eropa",
  otobutikUrl: process.env.NEXT_PUBLIC_OTOBUTIK_URL || "http://localhost:3003",
  whatsappNumber: "628112200889",
  whatsappDisplay: "+62 811-2200-889",
  alamat: "Jl. Tamblong No. 48, Sumur Bandung, Kota Bandung",
  jamOperasional: "Senin – Sabtu, 08.30 – 17.30 WIB",
};

export function formatRupiah(nominal: number | null | undefined): string {
  if (nominal == null || Number.isNaN(nominal)) return "Menunggu rincian";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}

export function formatTanggal(iso: string | null | undefined): string {
  if (!iso) return "—";
  const normalized = iso.includes("T")
    ? iso
    : iso.includes(" ")
      ? iso.replace(" ", "T")
      : `${iso}T00:00:00`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export const WO_STEPS = [
  { key: "registrasi", label: "Penerimaan" },
  { key: "diagnosis", label: "Pemeriksaan" },
  { key: "estimasi", label: "Estimasi" },
  { key: "menunggu_dp", label: "Persetujuan & DP" },
  { key: "dikerjakan", label: "Dikerjakan" },
  { key: "qc", label: "Uji Kualitas" },
  { key: "selesai", label: "Siap Diambil" },
  { key: "diserahkan", label: "Diserahkan" },
] as const;

export const WO_STATUS_LABEL: Record<string, string> = {
  registrasi: "Penerimaan Kendaraan",
  diagnosis: "Pemeriksaan Mekanik",
  estimasi: "Penyusunan Estimasi",
  menunggu_dp: "Menunggu Persetujuan & DP",
  dikerjakan: "Sedang Dikerjakan",
  qc: "Pemeriksaan Akhir (QC)",
  selesai: "Selesai · Siap Diambil",
  diserahkan: "Sudah Diserahkan",
  batal: "Dibatalkan",
};

export const BOOKING_STATUS_LABEL: Record<string, string> = {
  menunggu: "Menunggu Konfirmasi Bengkel",
  dikonfirmasi: "Jadwal Dikonfirmasi",
  masuk_wo: "Kendaraan Sudah Masuk Bengkel",
  batal: "Dibatalkan",
};

export const JAM_SLOT_LABEL: Record<string, string> = {
  pagi: "Pagi (08.30 – 11.30 WIB)",
  siang: "Siang (12.30 – 15.00 WIB)",
  sore: "Sore (15.00 – 17.00 WIB)",
};

export const CATEGORY_DETAILS: Record<string, { sub: string; estimasi: string }> = {
  MESIN: {
    sub: "Diagnosa komprehensif mesin Eropa, kalibrasi injeksi, dan peremajaan performa.",
    estimasi: "1 – 2 hari kerja",
  },
  KAKI: {
    sub: "Perbaikan suspensi udara (airmatic), shock absorber, bushing, dan keselarasan sasis.",
    estimasi: "1 – 2 hari kerja",
  },
  REM: {
    sub: "Penggantian kampas rem, rotor cakram performa, dan kuras minyak rem standar pabrikan.",
    estimasi: "3 – 5 jam",
  },
  LISTRIK: {
    sub: "Pemindaian ECU pabrikan (Mercedes, BMW, Porsche, Audi), modul kelistrikan, dan sensor.",
    estimasi: "1 hari kerja",
  },
  AC: {
    sub: "Flushing kompresor, pengecekan kebocoran evaporator, dan kalibrasi kabin dual-zone.",
    estimasi: "3 – 6 jam",
  },
  OVERHAUL: {
    sub: "Rekondisi transmisi otomatis (ZF, 7G/9G-Tronic, PDK) dan turun mesin presisi.",
    estimasi: "5 – 10 hari kerja",
  },
  RINGAN: {
    sub: "Servis berkala, penggantian oli mesin sintetis penuh, filter, dan inspeksi 40 titik.",
    estimasi: "2 – 3 jam",
  },
};

export function buildBookingWhatsappUrl(params: {
  kode: string;
  nama: string;
  merekTipe: string;
  nomorPolisi: string;
  tanggal: string;
  jam: string;
}): string {
  const slot = JAM_SLOT_LABEL[params.jam] || params.jam;
  const pesan = [
    `Halo Bengkel Bandung Oto Butik, saya baru melakukan booking servis online.`,
    `Kode Booking: ${params.kode}`,
    `Nama: ${params.nama}`,
    `Kendaraan: ${params.merekTipe} (${params.nomorPolisi})`,
    `Jadwal: ${params.tanggal} · ${slot}`,
    `Mohon konfirmasi kedatangan. Terima kasih.`,
  ].join("\n");
  return `https://wa.me/${BENGKEL_CONFIG.whatsappNumber}?text=${encodeURIComponent(pesan)}`;
}
