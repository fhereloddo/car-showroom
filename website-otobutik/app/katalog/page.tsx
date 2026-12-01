import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { KatalogClient } from "@/components/KatalogClient";
import { KATALOG_COPY } from "@/lib/content";
import { listKatalogTersedia } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Koleksi — Bandung Oto Butik",
  description:
    "Koleksi mobil Eropa, sport, dan executive pilihan yang tersedia di Galeri Tamblong Bandung & PIK 2 Jakarta.",
};

export default function KatalogPage() {
  const units = listKatalogTersedia();

  return (
    <>
      <Navbar solid />
      <main>
        <section className="katalog-header">
          <div className="container">
            <Link href="/" className="back-link">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>{KATALOG_COPY.backLabel}</span>
            </Link>

            <p className="eyebrow eyebrow--dark">{KATALOG_COPY.eyebrow}</p>
            <h1 className="display-h2 katalog-title">{KATALOG_COPY.headline}</h1>
            <p className="body-p katalog-intro">{KATALOG_COPY.intro}</p>

            <KatalogClient initialUnits={units} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
