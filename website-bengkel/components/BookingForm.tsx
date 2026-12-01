"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, MessageCircle } from "lucide-react";
import { BENGKEL_CONFIG, IS_STATIC_DEMO, JAM_SLOT_LABEL } from "@/lib/site-config";
import { demoCreateBooking } from "@/lib/demo-store";

export interface ServiceCategoryOption {
  id: number;
  kode: string;
  nama: string;
}

interface BookingFormProps {
  categories: ServiceCategoryOption[];
  defaultCategoryId?: number | null;
}

interface CreatedBooking {
  kode_booking: string;
  nama_pelanggan: string;
  nomor_polisi: string;
  merek_tipe: string;
  tanggal_kunjungan: string;
  jam_kunjungan: string;
  whatsapp_url: string;
}

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function BookingForm({ categories, defaultCategoryId }: BookingFormProps) {
  const [nama, setNama] = useState("");
  const [telepon, setTelepon] = useState("");
  const [nomorPolisi, setNomorPolisi] = useState("");
  const [merekTipe, setMerekTipe] = useState("");
  const [tahun, setTahun] = useState("");
  const [categoryId, setCategoryId] = useState(
    defaultCategoryId ? String(defaultCategoryId) : ""
  );
  const [tanggal, setTanggal] = useState(getDefaultDate);
  const [jam, setJam] = useState<"pagi" | "siang" | "sore">("pagi");
  const [keluhan, setKeluhan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreatedBooking | null>(null);

  useEffect(() => {
    if (defaultCategoryId || typeof window === "undefined") return;
    const raw = new URLSearchParams(window.location.search).get("kategori");
    if (raw && /^\d+$/.test(raw)) {
      setCategoryId(raw);
    }
  }, [defaultCategoryId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (IS_STATIC_DEMO) {
        const selectedCat = categories.find((c) => String(c.id) === categoryId)?.nama ?? null;
        const res = demoCreateBooking({
          nama_pelanggan: nama,
          telepon,
          nomor_polisi: nomorPolisi,
          merek_tipe: merekTipe,
          tahun: tahun ? Number(tahun) : null,
          kategori_nama: selectedCat,
          tanggal_kunjungan: tanggal,
          jam_kunjungan: jam,
          keluhan,
        });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        setResult({
          ...res.booking,
          whatsapp_url: res.whatsapp_url,
        });
        return;
      }

      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_pelanggan: nama,
          telepon,
          nomor_polisi: nomorPolisi,
          merek_tipe: merekTipe,
          tahun: tahun || null,
          service_category_id: categoryId ? Number(categoryId) : null,
          tanggal_kunjungan: tanggal,
          jam_kunjungan: jam,
          keluhan,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim booking.");
        return;
      }
      setResult({
        ...data.booking,
        whatsapp_url: data.whatsapp_url,
      });
    } catch {
      setError("Koneksi terganggu. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="panel" style={{ maxWidth: 680 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <CheckCircle2 size={24} color="#15803d" />
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>
            Booking Servis Berhasil Tercatat
          </h2>
        </div>

        <p className="body-p" style={{ marginBottom: 24 }}>
          Permintaan jadwal Anda sudah masuk ke sistem Bengkel Bandung Oto Butik. Simpan
          kode booking berikut untuk memantau status kendaraan Anda.
        </p>

        <div
          style={{
            padding: 20,
            border: "1px solid #0a0a0a",
            borderRadius: 4,
            background: "#f7f7f7",
            marginBottom: 24,
          }}
        >
          <div className="summary-label">Kode Booking Anda</div>
          <div className="tabular" style={{ fontSize: 28, fontWeight: 600, letterSpacing: "0.04em" }}>
            {result.kode_booking}
          </div>
          <div
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: "1px solid #e5e5e5",
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 10,
              fontSize: 13,
            }}
          >
            <div>
              <span style={{ color: "#525252" }}>Pemilik:</span>{" "}
              <strong>{result.nama_pelanggan}</strong>
            </div>
            <div>
              <span style={{ color: "#525252" }}>Kendaraan:</span>{" "}
              <strong>
                {result.merek_tipe} ({result.nomor_polisi})
              </strong>
            </div>
            <div>
              <span style={{ color: "#525252" }}>Tanggal:</span>{" "}
              <strong className="tabular">{result.tanggal_kunjungan}</strong>
            </div>
            <div>
              <span style={{ color: "#525252" }}>Waktu:</span>{" "}
              <strong>{JAM_SLOT_LABEL[result.jam_kunjungan] ?? result.jam_kunjungan}</strong>
            </div>
          </div>
        </div>

        <div className="cta-row" style={{ marginTop: 0 }}>
          <a
            href={result.whatsapp_url}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
          >
            <MessageCircle size={15} />
            <span>Kirim Konfirmasi via WhatsApp</span>
            <ArrowUpRight size={14} />
          </a>
          <Link href="/cek-servis" className="btn btn-outline">
            <span>Cek Status Servis</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="two-col">
      <form className="panel" onSubmit={handleSubmit}>
        <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 500 }}>
          Data Kunjungan &amp; Kendaraan
        </h2>
        <p className="body-p" style={{ fontSize: 13, marginBottom: 24 }}>
          Isi data singkat di bawah ini — tidak perlu membuat akun atau kata sandi.
        </p>

        {error && (
          <div className="alert-error" style={{ marginBottom: 18 }}>
            {error}
          </div>
        )}

        <div className="field-grid">
          <div className="field">
            <label className="field-label" htmlFor="bk-nama">
              Nama Lengkap *
            </label>
            <input
              id="bk-nama"
              className="input"
              required
              placeholder="Contoh: Reza Pratama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="bk-hp">
              Nomor HP / WhatsApp *
            </label>
            <input
              id="bk-hp"
              className="input tabular"
              required
              placeholder="Contoh: 0812-3456-7890"
              value={telepon}
              onChange={(e) => setTelepon(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="bk-plat">
              Plat Nomor *
            </label>
            <input
              id="bk-plat"
              className="input"
              required
              placeholder="Contoh: D 1998 BOB"
              value={nomorPolisi}
              onChange={(e) => setNomorPolisi(e.target.value.toUpperCase())}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="bk-merek">
              Merek &amp; Tipe Mobil *
            </label>
            <input
              id="bk-merek"
              className="input"
              required
              placeholder="Contoh: Mercedes-Benz E300 AMG"
              value={merekTipe}
              onChange={(e) => setMerekTipe(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="bk-tahun">
              Tahun Kendaraan
            </label>
            <input
              id="bk-tahun"
              type="number"
              min={1970}
              max={2030}
              className="input tabular"
              placeholder="Contoh: 2021"
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="bk-layanan">
              Kategori Layanan
            </label>
            <select
              id="bk-layanan"
              className="select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Pilih kategori (opsional)</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="field field-full">
            <label className="field-label" htmlFor="bk-tgl">
              Tanggal Kunjungan *
            </label>
            <input
              id="bk-tgl"
              type="date"
              required
              className="input tabular"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
            />
          </div>

          <div className="field field-full">
            <span className="field-label">Pilihan Waktu Kedatangan *</span>
            <div className="slot-group">
              {(
                [
                  { id: "pagi", label: "Pagi", jam: "08.30 – 11.30" },
                  { id: "siang", label: "Siang", jam: "12.30 – 15.00" },
                  { id: "sore", label: "Sore", jam: "15.00 – 17.00" },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setJam(s.id)}
                  className={`slot-btn ${jam === s.id ? "slot-btn--active" : ""}`}
                >
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{s.label}</div>
                  <div
                    className="tabular"
                    style={{
                      fontSize: 12,
                      opacity: jam === s.id ? 0.8 : 0.65,
                      marginTop: 2,
                    }}
                  >
                    {s.jam}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="field field-full">
            <label className="field-label" htmlFor="bk-keluhan">
              Keluhan atau Permintaan Servis *
            </label>
            <textarea
              id="bk-keluhan"
              className="textarea"
              required
              placeholder="Contoh: Servis berkala 40.000 km, lampu check engine menyala saat pagi, dan bunyi halus di kaki-kaki depan."
              value={keluhan}
              onChange={(e) => setKeluhan(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Menyimpan Jadwal..." : "Kirim Booking Servis"}
          </button>
        </div>
      </form>

      <aside className="panel-subtle" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div>
          <p className="eyebrow" style={{ marginBottom: 8 }}>
            INFORMASI KUNJUNGAN
          </p>
          <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 500 }}>
            Bengkel Tamblong, Bandung
          </h3>
          <p className="body-p" style={{ fontSize: 14 }}>
            {BENGKEL_CONFIG.alamat}
          </p>
          <p className="body-p tabular" style={{ fontSize: 13, marginTop: 6 }}>
            {BENGKEL_CONFIG.jamOperasional}
          </p>
        </div>

        <div style={{ paddingTop: 18, borderTop: "1px solid #e5e5e5" }}>
          <p className="eyebrow" style={{ marginBottom: 8 }}>
            SETELAH BOOKING
          </p>
          <ol
            style={{
              margin: 0,
              paddingLeft: 18,
              fontSize: 13,
              color: "#525252",
              lineHeight: 1.75,
            }}
          >
            <li>Admin bengkel menerima jadwal Anda secara otomatis di sistem.</li>
            <li>Saat mobil tiba, mekanik langsung melakukan pemeriksaan tanpa daftar ulang.</li>
            <li>Estimasi biaya dapat Anda setujui atau tolak langsung melalui halaman Cek Status.</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
