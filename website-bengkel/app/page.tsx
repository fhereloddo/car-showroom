import Link from "next/link";
import { ArrowRight, CalendarCheck, ClipboardCheck, ShieldCheck } from "lucide-react";
import { BengkelNav } from "@/components/BengkelNav";
import { BengkelFooter } from "@/components/BengkelFooter";
import { getDb } from "@/lib/db";
import { CATEGORY_DETAILS, assetPath } from "@/lib/site-config";

export const dynamic = "force-dynamic";

const BRANDS = [
  "Mercedes-Benz",
  "BMW",
  "Porsche",
  "Audi",
  "Volkswagen",
  "MINI",
  "Lexus",
  "Land Rover",
];

const WORKFLOW_STEPS = [
  {
    no: "01",
    judul: "Pesan Jadwal Online",
    uraian:
      "Pilih tanggal, waktu kunjungan, dan keluhan kendaraan dari ponsel tanpa perlu antre di bengkel.",
  },
  {
    no: "02",
    judul: "Pemeriksaan & Diagnosa",
    uraian:
      "Mekanik spesialis memeriksa kendaraan Anda dan menyusun daftar rekomendasi pekerjaan yang diperlukan.",
  },
  {
    no: "03",
    judul: "Setujui Estimasi di Web",
    uraian:
      "Tinjau rincian biaya jasa dan suku cadang secara transparan — tekan Setujui atau Tolak langsung dari halaman Cek Status.",
  },
  {
    no: "04",
    judul: "Uji Kualitas & Garansi Resmi",
    uraian:
      "Setiap pekerjaan melewati QC akhir sebelum serah terima dan dilindungi garansi resmi bengkel.",
  },
];

export default function BengkelHomePage() {
  const db = getDb();
  const categories = db
    .prepare("SELECT id, kode, nama FROM service_categories ORDER BY id ASC")
    .all() as Array<{ id: number; kode: string; nama: string }>;

  return (
    <>
      <BengkelNav />
      <main>
        {/* 1. EDITORIAL HERO */}
        <section className="bk-hero">
          <div className="container">
            <div className="bk-hero-grid">
              <div>
                <p className="eyebrow eyebrow--light">
                  BENGKEL SPESIALIS MOBIL EROPA · BANDUNG
                </p>
                <h1 className="h1-editorial">
                  Perawatan presisi dengan estimasi yang sepenuhnya transparan.
                </h1>
                <p className="body-p body-p--light" style={{ maxWidth: 520 }}>
                  Ditangani oleh mekanik berpengalaman untuk Mercedes-Benz, BMW, Porsche,
                  dan kendaraan pilihan lainnya. Pesan jadwal, pantau pengerjaan, hingga
                  setujui estimasi langsung dari ponsel Anda.
                </p>

                <div className="cta-row">
                  <Link href="/booking" className="btn btn-primary">
                    <span>Booking Servis Sekarang</span>
                    <ArrowRight size={15} />
                  </Link>
                  <Link href="/cek-servis" className="btn btn-outline-light">
                    <span>Cek Status &amp; Estimasi</span>
                  </Link>
                </div>
              </div>

              <div className="bk-hero-photo">
                <img
                  src={assetPath("/media/bengkel-eropa.jpg")}
                  alt="Mercedes-Benz di Bengkel Spesialis Bandung Oto Butik"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. THREE MAIN PORTAL ACTIONS */}
        <section className="action-strip" aria-label="Aksi cepat pelanggan">
          <div className="container">
            <div className="action-strip-grid">
              <Link href="/booking" className="action-tile">
                <CalendarCheck size={20} strokeWidth={1.6} color="#2563eb" />
                <h2 className="action-tile-title">
                  <span>Booking Jadwal Servis</span>
                  <ArrowRight size={16} />
                </h2>
                <p className="body-p" style={{ fontSize: 14 }}>
                  Tentukan hari kunjungan dan keluhan kendaraan. Kode booking langsung
                  tercatat di sistem bengkel kami.
                </p>
              </Link>

              <Link href="/cek-servis" className="action-tile">
                <ClipboardCheck size={20} strokeWidth={1.6} color="#2563eb" />
                <h2 className="action-tile-title">
                  <span>Pantau &amp; Setujui Estimasi</span>
                  <ArrowRight size={16} />
                </h2>
                <p className="body-p" style={{ fontSize: 14 }}>
                  Masukkan plat nomor dan 4 digit terakhir HP untuk melihat progres servis
                  serta menyetujui rincian biaya.
                </p>
              </Link>

              <Link href="/garansi" className="action-tile">
                <ShieldCheck size={20} strokeWidth={1.6} color="#2563eb" />
                <h2 className="action-tile-title">
                  <span>Cek &amp; Klaim Garansi</span>
                  <ArrowRight size={16} />
                </h2>
                <p className="body-p" style={{ fontSize: 14 }}>
                  Periksa masa berlaku garansi servis Anda dan ajukan klaim resmi apabila
                  keluhan kembali muncul.
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* 3. DAFTAR LAYANAN SPESIALIS (DARI DB) */}
        <section className="section-pad">
          <div className="container">
            <p className="eyebrow">KEAHLIAN &amp; LAYANAN</p>
            <h2 className="h2-editorial" style={{ maxWidth: 620 }}>
              Penanganan menyeluruh dari servis berkala hingga diagnostik mendalam.
            </h2>

            <div className="services-grid">
              {categories.map((cat) => {
                const detail = CATEGORY_DETAILS[cat.kode];
                return (
                  <div key={cat.id} className="service-cell">
                    <h3 className="service-cell-title">{cat.nama}</h3>
                    <p className="body-p" style={{ fontSize: 14 }}>
                      {detail?.sub ??
                        "Pemeriksaan dan perbaikan sesuai standar teknis pabrikan."}
                    </p>
                    <div className="service-cell-foot">
                      <span className="tabular">
                        Estimasi: {detail?.estimasi ?? "Sesuai diagnosa"}
                      </span>
                      <Link
                        href={`/booking?kategori=${cat.id}`}
                        style={{
                          color: "#2563eb",
                          fontWeight: 500,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <span>Booking</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. ALUR TRANSPARAN (OBSIDIAN BAND) */}
        <section className="section-dark">
          <div className="container">
            <p className="eyebrow eyebrow--light">STANDAR PELAYANAN</p>
            <h2 className="h2-editorial" style={{ maxWidth: 640 }}>
              Tidak ada pengerjaan tanpa persetujuan Anda terlebih dahulu.
            </h2>

            <div className="steps-grid">
              {WORKFLOW_STEPS.map((st) => (
                <div key={st.no}>
                  <div className="step-num tabular">{st.no}</div>
                  <h3 className="step-title">{st.judul}</h3>
                  <p className="body-p body-p--light" style={{ fontSize: 14 }}>
                    {st.uraian}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. MEREK SPESIALIS */}
        <section className="section-subtle">
          <div className="container">
            <p className="eyebrow">MEREK YANG KAMI TANGANI</p>
            <h2 className="h2-editorial" style={{ fontSize: 28 }}>
              Berpengalaman pada arsitektur kendaraan Eropa &amp; premium.
            </h2>
            <div className="brands-list">
              {BRANDS.map((b) => (
                <span key={b} className="brand-chip">
                  {b}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>
      <BengkelFooter />
    </>
  );
}
