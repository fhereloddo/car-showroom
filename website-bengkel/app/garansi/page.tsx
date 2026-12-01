import type { Metadata } from "next";
import { BengkelNav } from "@/components/BengkelNav";
import { BengkelFooter } from "@/components/BengkelFooter";
import { GaransiClient } from "@/components/GaransiClient";

export const metadata: Metadata = {
  title: "Cek & Klaim Garansi — Bengkel Bandung Oto Butik",
  description:
    "Periksa masa berlaku garansi servis Anda dan ajukan klaim resmi langsung ke Bengkel Bandung Oto Butik.",
};

export default function GaransiPage() {
  return (
    <>
      <BengkelNav />
      <main>
        <section className="page-head">
          <div className="container">
            <p className="eyebrow">PERLINDUNGAN PURNA SERVIS</p>
            <h1 className="h2-editorial">Cek &amp; Klaim Garansi Servis</h1>
            <p className="body-p" style={{ marginTop: 10, maxWidth: 640 }}>
              Setiap pekerjaan selesai di Bengkel Bandung Oto Butik dilengkapi garansi
              resmi jasa mekanik dan suku cadang. Periksa masa aktif atau ajukan klaim di
              bawah ini.
            </p>
          </div>
        </section>

        <section className="section-pad" style={{ paddingTop: 36 }}>
          <div className="container">
            <GaransiClient />
          </div>
        </section>
      </main>
      <BengkelFooter />
    </>
  );
}
