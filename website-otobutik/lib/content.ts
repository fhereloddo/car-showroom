const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function assetPath(src: string): string {
  if (!BASE_PATH || !src.startsWith("/")) return src;
  return `${BASE_PATH}${src}`;
}

export const SITE_CONFIG = {
  brand: "Bandung Oto Butik",
  shortBrand: "BOB",
  tagline: "Kurasi Mobil Eropa & Koleksi Terpilih",
  bengkelUrl: process.env.NEXT_PUBLIC_BENGKEL_URL || "http://localhost:3004",
  whatsappNumber: "628112200888",
  whatsappDisplay: "+62 811-2200-888",
  showrooms: [
    {
      kota: "Bandung",
      nama: "Galeri Tamblong",
      alamat: "Jl. Tamblong No. 48, Sumur Bandung, Kota Bandung",
      jam: "Senin – Sabtu, 09.00 – 18.00 WIB",
    },
    {
      kota: "Jakarta",
      nama: "Galeri PIK 2",
      alamat: "Pantai Indah Kapuk 2, Distrik Otomotif Blok B-12",
      jam: "Senin – Minggu, 10.00 – 19.00 WIB",
    },
  ],
};

export function buildWhatsappUnitUrl(merekTipe: string, tahun?: number | null): string {
  const label = tahun ? `${merekTipe} (${tahun})` : merekTipe;
  const pesan = `Halo Bandung Oto Butik, saya tertarik dengan unit ${label} yang tampil di katalog website. Boleh informasi harga dan jadwal kunjungan showroom?`;
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(pesan)}`;
}

export function buildWhatsappGeneralUrl(topik?: string): string {
  const pesan =
    topik ||
    "Halo Bandung Oto Butik, saya ingin menjadwalkan kunjungan pribadi ke showroom.";
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(pesan)}`;
}

export const EDITORIAL_PROFILE = {
  eyebrow: "PROFIL SHOWROOM · BANDUNG OTO BUTIK",
  headline: "PRESISI & KEASLIAN",
  lead: "Bandung Oto Butik dibangun oleh lingkar kecil kurator, mekanik spesialis, dan pecinta otomotif Eropa yang berbagi satu keyakinan: setiap mobil di lantai galeri harus memiliki riwayat utuh, keaslian komponen, dan kesiapan pakai tanpa kompromi.",
  detailCaption:
    "Setiap kendaraan melewati pemeriksaan menyeluruh 120 titik — mulai dari struktur sasis, pembacaan ECU pabrikan, hingga presisi kaki-kaki dan kelengkapan dokumen resmi — sebelum layak menyandang kurasi Bandung Oto Butik.",
  galleryEyebrow: "GALERI TAMBLONG & PIK 2",
  galleryHeadline: "RUANG KURASI PRIBADI",
  galleryProse:
    "Kunjungan dilakukan secara tenang dan personal bersama konsultan kami. Dari sportcar koleksi hingga sedan eksekutif harian, seluruh unit dirawat langsung oleh divisi bengkel internal sebelum maupun sesudah serah terima.",
  galleryCaption:
    "Lantai Galeri Tamblong, Bandung — menampilkan pilihan unit koleksi Eropa dan sport yang siap diinspeksi langsung berdasarkan janji temu.",
  pillars: [
    {
      angka: "01",
      judul: "Kurasi Ketat & Inspeksi 120 Titik",
      uraian:
        "Setiap unit diperiksa dari struktur sasis, diagnosa ECU pabrikan, hingga riwayat servis sebelum masuk katalog.",
    },
    {
      angka: "02",
      judul: "Transparansi Dokumen & Riwayat",
      uraian:
        "Kelengkapan BPKB, STNK, faktur, dan kunci cadangan diverifikasi secara langsung untuk ketenangan kepemilikan.",
    },
    {
      angka: "03",
      judul: "Dukungan Bengkel Spesialis Internal",
      uraian:
        "Kepemilikan tidak berhenti saat serah terima — tim mekanik Eropa kami mendampingi perawatan jangka panjang Anda.",
    },
  ],
};

export const EDITORIAL_HISTORY = {
  eyebrow: "SEJARAH & PERJALANAN",
  headline: "Dari garasi kurasi di jantung Bandung menuju dua galeri modern.",
  intro:
    "Perjalanan kami tumbuh bersama kepercayaan para antusias otomotif yang menginginkan pengalaman membeli dan merawat mobil kelas atas secara tenang, jujur, dan personal.",
  milestones: [
    {
      tahun: "2018",
      judul: "Awal Mula di Tamblong, Bandung",
      uraian:
        "Memulai galeri butik pertama dengan fokus pada sedan dan coupe Eropa berjarak tempuh rendah serta riwayat servis terawat.",
    },
    {
      tahun: "2021",
      judul: "Lahirnya Bengkel Spesialis Internal",
      uraian:
        "Membangun divisi bengkel khusus mobil Eropa dilengkapi perangkat diagnosa modern guna menjaga standar kualitas sebelum dan sesudah serah terima.",
    },
    {
      tahun: "2024",
      judul: "Pembukaan Galeri PIK 2, Jakarta",
      uraian:
        "Memperluas jangkauan ke wilayah Jabodetabek untuk melayani kolektor sportcar dan kendaraan eksekutif secara langsung.",
    },
    {
      tahun: "2026",
      judul: "Ekosistem Digital Showroom & Bengkel",
      uraian:
        "Menghubungkan layanan kurasi showroom dengan portal pelanggan bengkel secara transparan — dari pemesanan jadwal hingga persetujuan estimasi dan garansi.",
    },
  ],
};

export const WORKSHOP_FEATURE = {
  eyebrow: "DIVISI BENGKEL SPESIALIS",
  headline: "Perawatan presisi untuk mobil Eropa Anda, kini sepenuhnya transparan.",
  body: "Portal Bengkel Bandung Oto Butik dirancang terpisah untuk memberi pengalaman servis yang modern: pesan jadwal kunjungan dari ponsel, pantau progres pengerjaan bengkel secara langsung, setujui rincian estimasi sebelum dikerjakan, dan cek masa garansi perbaikan Anda kapan saja.",
  highlights: [
    "Pesan jadwal servis online tanpa antre",
    "Pantau progres & setujui estimasi langsung di web",
    "Rekam jejak perawatan & klaim garansi resmi",
  ],
};

export const MODEL_ATTRIBUTION = {
  text: 'Visual 3D pembuka: "Mercedes-Benz A45 AMG 2018" oleh Lexyc16 (Sketchfab), lisensi CC BY-NC 4.0.',
  url: "https://sketchfab.com/3d-models/mercedes-benz-a45-amg-2018-9482f251f9c34a6e91d7777db5934cfc",
};
