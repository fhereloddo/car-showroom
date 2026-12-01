import type { Metadata } from "next";
import { BengkelNav } from "@/components/BengkelNav";
import { BengkelFooter } from "@/components/BengkelFooter";
import { CekServisClient } from "@/components/CekServisClient";

export const metadata: Metadata = {
  title: "Cek Status & Persetujuan Estimasi — Bengkel Bandung Oto Butik",
  description:
    "Pantau progres servis mobil Anda dan setujui atau tolak rincian estimasi langsung melalui portal Bengkel Bandung Oto Butik.",
};

export default function CekServisPage() {
  return (
    <>
      <BengkelNav />
      <main>
        <section className="page-head">
          <div className="container">
            <p className="eyebrow">PANTAU PENGERJAAN</p>
            <h1 className="h2-editorial">Cek Status &amp; Persetujuan Estimasi</h1>
            <p className="body-p" style={{ marginTop: 10, maxWidth: 640 }}>
              Masukkan plat nomor kendaraan dan 4 digit terakhir nomor HP Anda untuk
              memantau tahapan bengkel serta menyetujui rincian pekerjaan.
            </p>
          </div>
        </section>

        <section className="section-pad" style={{ paddingTop: 36 }}>
          <div className="container">
            <CekServisClient />
          </div>
        </section>
      </main>
      <BengkelFooter />
    </>
  );
}
