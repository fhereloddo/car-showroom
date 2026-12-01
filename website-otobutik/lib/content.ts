export const EASE_LUXURY = [0.65, 0.01, 0.05, 0.99] as const;

export const SITE_CONFIG = {
  brand: "Bandung Oto Butik",
  shortBrand: "BOB",
  tagline: "Galeri Kurasi Otomotif Eropa",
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
} as const;

export function formatKm(km: number | null): string {
  return km == null ? "—" : `${km.toLocaleString("id-ID")} km`;
}

export function buildWhatsappUnitUrl(merekTipe: string, tahun?: number | null): string {
  const label = tahun ? `${merekTipe} (${tahun})` : merekTipe;
  const pesan = `Halo Bandung Oto Butik, saya tertarik dengan unit ${label} di katalog. Boleh info penawaran privat dan jadwal kunjungan galeri?`;
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(pesan)}`;
}

export function buildWhatsappGeneralUrl(topik?: string): string {
  const pesan =
    topik ||
    "Halo Bandung Oto Butik, saya ingin menjadwalkan kunjungan privat ke galeri.";
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(pesan)}`;
}

export const HERO_CONTENT = {
  eyebrow: "TAMBLONG BANDUNG · PIK 2 JAKARTA",
  headlineLines: ["Mahakarya Eropa,", "dikurasi dengan presisi."],
  sub: "Rekam jejak utuh, presisi mekanikal, dan naungan bengkel spesialis internal.",
  primaryCta: "Lihat Koleksi",
  secondaryCta: "Portal Bengkel",
  scrollLabel: "Kisah Galeri",
} as const;

export const EDITORIAL_PROFILE = {
  eyebrow: "FILOSOFI GALERI",
  headlineLines: ["PRESISI &", "KEASLIAN"],
  lead: "Di tangan kurator dan mekanik Eropa kami, setiap unit hadir bak karya koleksi — riwayat utuh, komponen asli, siap melaju.",
  detailCaption:
    "Lulus inspeksi 120 titik — dari tulang sasis, diagnosa ECU pabrikan, hingga keabsahan dokumen — sebelum menyandang cap kurasi kami.",
  galleryEyebrow: "GALERI TAMBLONG & PIK 2",
  galleryHeadlineLines: ["RUANG KURASI", "PRIBADI"],
  galleryProse:
    "Kunjungan privat yang tenang bersama konsultan kami. Setiap sportcar koleksi dan sedan eksekutif dirawat bengkel internal sebelum dan sesudah serah terima.",
  galleryCaption:
    "Galeri Tamblong, Bandung — ruang privat bagi unit Eropa pilihan yang siap diinspeksi lewat janji temu.",
  pillars: [
    {
      angka: "01",
      judul: "Inspeksi 120 Titik",
      uraian:
        "Sasis, ECU pabrikan, dan rekam servis diuji tuntas sebelum melangkah ke lantai galeri.",
    },
    {
      angka: "02",
      judul: "Keabsahan Dokumen Utuh",
      uraian:
        "BPKB, STNK, faktur, dan kunci cadangan terverifikasi langsung demi ketenangan kepemilikan.",
    },
    {
      angka: "03",
      judul: "Naungan Bengkel Internal",
      uraian:
        "Kepemilikan tak berhenti di serah terima — mekanik Eropa kami mengawal perawatan jangka panjang.",
    },
  ],
} as const;

export const EDITORIAL_HISTORY = {
  eyebrow: "JEJAK & WARISAN",
  headlineLines: ["Dari ruang kurasi Bandung,", "menuju dua galeri modern."],
  intro:
    "Tumbuh dari kepercayaan para kolektor yang mendambakan pengalaman memilih dan merawat mobil Eropa secara tenang, jujur, dan personal.",
  galleryCards: [
    {
      src: "/media/unit-slk.jpg",
      alt: "Koleksi roadster Eropa sejak awal kurasi di Bandung",
      judul: "Kurasi Roadster & Coupe",
      tahun: "2018",
    },
    {
      src: "/media/showroom-gallery.jpg",
      alt: "Lantai Galeri Tamblong Bandung dengan unit koleksi Eropa",
      judul: "Galeri Tamblong · Bandung",
      tahun: "2021",
    },
    {
      src: "/media/unit-alphard.jpg",
      alt: "Fasilitas galeri dan bengkel terpadu Bandung Oto Butik",
      judul: "Galeri & Bengkel Terpadu",
      tahun: "2024 – 2026",
    },
  ],
  milestones: [
    {
      tahun: "2018",
      judul: "Awal di Tamblong, Bandung",
      uraian:
        "Lahir sebagai butik sedan dan coupe Eropa berjarak tempuh rendah dan terawat.",
    },
    {
      tahun: "2021",
      judul: "Bengkel Spesialis Internal",
      uraian:
        "Mendirikan bengkel Eropa berperangkat diagnosa modern guna menjaga standar pra dan pascaserah terima.",
    },
    {
      tahun: "2024",
      judul: "Galeri PIK 2, Jakarta",
      uraian:
        "Menyapa kolektor sportcar dan kendaraan eksekutif Jabodetabek dalam ruang galeri kedua.",
    },
    {
      tahun: "2026",
      judul: "Ekosistem Digital Terpadu",
      uraian:
        "Menautkan showroom dan portal bengkel — dari jadwal servis hingga estimasi dan garansi.",
    },
  ],
} as const;

export const COLLECTION_PREVIEW = {
  eyebrow: "KOLEKSI GALERI",
  headlineLines: ["Koleksi pilihan,", "siap menyambut Anda."],
  ctaLabel: "Lihat Semua Unit",
} as const;

export const WORKSHOP_FEATURE = {
  eyebrow: "BENGKEL SPESIALIS",
  headlineLines: ["Sentuhan presisi bagi mobil Eropa,", "sepenuhnya transparan."],
  body: "Portal bengkel terpisah yang memberi ketenangan penuh — kendali jadwal, transparansi biaya, dan rekam jejak perawatan dalam satu genggaman.",
  highlights: [
    "Jadwal servis daring tanpa antre",
    "Pantau progres & setujui estimasi langsung",
    "Rekam jejak servis & garansi resmi",
  ],
  ctaLabel: "Buka Portal Bengkel",
} as const;

export const KATALOG_COPY = {
  backLabel: "Beranda",
  eyebrow: "KATALOG GALERI",
  headline: "Koleksi siap serah terima di Tamblong & PIK 2.",
  intro:
    "Setiap unit lulus inspeksi mekanikal dan verifikasi dokumen internal. Hubungi konsultan kami via WhatsApp untuk penawaran privat dan janji temu.",
  searchPlaceholder: "Cari merek, model, atau tahun",
  priceNote: "Penawaran privat",
  askPriceLabel: "Tanya Harga",
  emptyTitle: "Unit yang dicari belum tersedia.",
  emptyBody: "Ubah kata kunci pencarian atau hubungi konsultan untuk pesanan khusus.",
} as const;

export const MODEL_ATTRIBUTION = {
  text: 'Visual 3D pembuka: "Mercedes-Benz A45 AMG 2018" oleh Lexyc16 (Sketchfab), lisensi CC BY-NC 4.0.',
  url: "https://sketchfab.com/3d-models/mercedes-benz-a45-amg-2018-9482f251f9c34a6e91d7777db5934cfc",
} as const;
