import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { KatalogClient } from "@/components/KatalogClient";
import { listKatalogTersedia } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Mobil — Bandung Oto Butik",
  description:
    "Daftar unit mobil Eropa, sport, dan executive yang tersedia saat ini di Bandung Oto Butik (Galeri Tamblong & PIK 2).",
};

export default function KatalogPage() {
  const units = listKatalogTersedia();

  return (
    <>
      <Navbar solid />
      <main>
        <section className="katalog-header">
          <div className="container">
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontSize: 12,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#525252",
                marginBottom: 24,
              }}
            >
              <ArrowLeft size={14} />
              <span>Kembali ke Beranda</span>
            </Link>

            <p className="eyebrow eyebrow--dark">KOLEKSI TERSEDIA</p>
            <h1 className="display-h2" style={{ maxWidth: 680 }}>
              Kurasi unit siap serah terima di Galeri Tamblong &amp; PIK 2.
            </h1>
            <p className="body-p" style={{ marginTop: 14, maxWidth: 620 }}>
              Seluruh unit telah melalui pemeriksaan mekanikal dan verifikasi dokumen oleh tim
              internal kami. Untuk informasi harga dan jadwal melihat unit secara pribadi,
              silakan hubungi konsultan melalui WhatsApp.
            </p>

            <KatalogClient initialUnits={units} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
