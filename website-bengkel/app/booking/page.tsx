import type { Metadata } from "next";
import { BengkelNav } from "@/components/BengkelNav";
import { BengkelFooter } from "@/components/BengkelFooter";
import { BookingForm } from "@/components/BookingForm";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Servis — Bengkel Bandung Oto Butik",
  description: "Pesan jadwal kunjungan servis mobil Eropa Anda di Bengkel Bandung Oto Butik.",
};

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const params = await searchParams;
  const defaultCategoryId = params.kategori ? Number(params.kategori) : null;

  const db = getDb();
  const rawCategories = db
    .prepare("SELECT id, kode, nama FROM service_categories ORDER BY id ASC")
    .all() as Array<{ id: number; kode: string; nama: string }>;
  const categories = rawCategories.map((c) => ({
    id: Number(c.id),
    kode: String(c.kode),
    nama: String(c.nama),
  }));

  return (
    <>
      <BengkelNav />
      <main>
        <section className="page-head">
          <div className="container">
            <p className="eyebrow">JADWAL KUNJUNGAN</p>
            <h1 className="h2-editorial">Booking Servis Online</h1>
            <p className="body-p" style={{ marginTop: 10, maxWidth: 600 }}>
              Pilih hari kedatangan dan jelaskan keluhan kendaraan Anda. Slot mekanik akan
              kami siapkan sebelum Anda tiba di bengkel.
            </p>
          </div>
        </section>

        <section className="section-pad" style={{ paddingTop: 40 }}>
          <div className="container">
            <BookingForm
              categories={categories}
              defaultCategoryId={
                defaultCategoryId && Number.isInteger(defaultCategoryId)
                  ? defaultCategoryId
                  : null
              }
            />
          </div>
        </section>
      </main>
      <BengkelFooter />
    </>
  );
}
