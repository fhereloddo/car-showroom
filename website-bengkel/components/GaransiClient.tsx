"use client";

import { useState } from "react";
import { Search, ShieldCheck, ShieldOff } from "lucide-react";
import { formatTanggal } from "@/lib/site-config";

interface WarrantyClaim {
  id: number;
  tanggal_klaim: string;
  uraian_keluhan: string;
  keputusan: string;
  catatan: string | null;
}

interface WarrantyRecord {
  work_order_id: number;
  nomor_wo: string;
  status_wo?: string;
  status_garansi?: "menunggu_serah_terima" | "tanpa_garansi" | "aktif" | "kedaluwarsa";
  bisa_klaim?: boolean;
  ada_klaim_menunggu?: boolean;
  nomor_polisi: string;
  merek_tipe: string;
  tahun: number | null;
  nama_pelanggan: string;
  garansi_hari: number;
  tanggal_mulai_garansi: string | null;
  tanggal_berakhir_garansi: string | null;
  cakupan_garansi: string;
  syarat_garansi: string;
  aktif: boolean;
  sisa_hari: number;
  items: Array<{ id: number; uraian: string; status_kerja: string }>;
  claims: WarrantyClaim[];
}

export function GaransiClient() {
  const [plat, setPlat] = useState("");
  const [hp4, setHp4] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [warranties, setWarranties] = useState<WarrantyRecord[]>([]);
  const [activeClaimWoId, setActiveClaimWoId] = useState<number | null>(null);
  const [keluhanKlaim, setKeluhanKlaim] = useState("");
  const [submittingClaim, setSubmittingClaim] = useState(false);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await fetch("/api/garansi/cek", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomor_polisi: plat, hp4 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setWarranties([]);
        setError(data.error || "Riwayat garansi tidak ditemukan.");
        return;
      }
      setWarranties(data.warranties || []);
    } catch {
      setError("Koneksi terganggu. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitClaim(workOrderId: number) {
    setError(null);
    setNotice(null);
    setSubmittingClaim(true);
    try {
      const res = await fetch("/api/garansi/klaim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomor_polisi: plat,
          hp4,
          work_order_asal_id: workOrderId,
          uraian_keluhan: keluhanKlaim,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengajukan klaim garansi.");
        return;
      }

      setWarranties((prev) =>
        prev.map((w) =>
          w.work_order_id === workOrderId
            ? {
                ...w,
                bisa_klaim: false,
                ada_klaim_menunggu: true,
                claims: [data.claim, ...w.claims],
              }
            : w
        )
      );
      setActiveClaimWoId(null);
      setKeluhanKlaim("");
      setNotice(
        "Pengajuan klaim garansi Anda berhasil diterima dan tercatat di sistem bengkel. Admin kami akan segera menghubungi Anda untuk penjadwalan pemeriksaan ulang."
      );
    } catch {
      setError("Gagal mengirim klaim garansi.");
    } finally {
      setSubmittingClaim(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <form className="panel" onSubmit={handleLookup}>
        <div className="lookup-bar">
          <div className="field">
            <label className="field-label" htmlFor="gr-plat">
              Plat Nomor Kendaraan
            </label>
            <input
              id="gr-plat"
              className="input"
              required
              placeholder="Contoh: D 1742 BDI"
              value={plat}
              onChange={(e) => setPlat(e.target.value.toUpperCase())}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="gr-hp4">
              4 Digit Terakhir Nomor HP
            </label>
            <input
              id="gr-hp4"
              className="input tabular"
              required
              maxLength={4}
              inputMode="numeric"
              placeholder="Contoh: 0303"
              value={hp4}
              onChange={(e) => setHp4(e.target.value.replace(/\D/g, "").slice(0, 4))}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Search size={15} />
            <span>{loading ? "Memeriksa..." : "Cek Garansi"}</span>
          </button>
        </div>
      </form>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

      {warranties.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {warranties.map((w) => (
            <article key={w.work_order_id} className="panel">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "flex-start",
                  paddingBottom: 16,
                  borderBottom: "1px solid #e5e5e5",
                }}
              >
                <div>
                  <div className="tabular" style={{ fontSize: 12, color: "#525252" }}>
                    Nota Servis {w.nomor_wo}
                  </div>
                  <h2 style={{ margin: "4px 0 4px", fontSize: 21, fontWeight: 500 }}>
                    {w.merek_tipe} ({w.nomor_polisi})
                  </h2>
                  <div style={{ fontSize: 13, color: "#525252" }}>
                    Pemilik: {w.nama_pelanggan}
                  </div>
                </div>

                <span
                  className={`badge ${
                    w.status_garansi === "menunggu_serah_terima"
                      ? "badge-warn"
                      : w.aktif
                        ? "badge-success"
                        : "badge-danger"
                  }`}
                >
                  {w.aktif ? <ShieldCheck size={13} /> : <ShieldOff size={13} />}
                  <span className="tabular">
                    {w.status_garansi === "menunggu_serah_terima"
                      ? "Menunggu Serah Terima"
                      : w.status_garansi === "tanpa_garansi"
                        ? "Tanpa Garansi"
                        : w.aktif
                          ? `Garansi Aktif · ${w.sisa_hari} hari lagi`
                          : "Masa Garansi Berakhir"}
                  </span>
                </span>
              </div>

              <div className="summary-row" style={{ marginTop: 18 }}>
                <div className="summary-box">
                  <div className="summary-label">Masa Garansi</div>
                  <div className="summary-val tabular" style={{ fontSize: 17 }}>
                    {w.garansi_hari} Hari
                  </div>
                </div>
                <div className="summary-box">
                  <div className="summary-label">Berlaku Mulai</div>
                  <div className="summary-val tabular" style={{ fontSize: 17 }}>
                    {formatTanggal(w.tanggal_mulai_garansi)}
                  </div>
                </div>
                <div className="summary-box">
                  <div className="summary-label">Berakhir Pada</div>
                  <div className="summary-val tabular" style={{ fontSize: 17 }}>
                    {formatTanggal(w.tanggal_berakhir_garansi)}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: 14, color: "#525252", marginBottom: 16 }}>
                <div>
                  <strong style={{ color: "#0a0a0a" }}>Cakupan:</strong>{" "}
                  {w.cakupan_garansi}
                </div>
                <div style={{ marginTop: 4 }}>
                  <strong style={{ color: "#0a0a0a" }}>Ketentuan:</strong>{" "}
                  {w.syarat_garansi}
                </div>
              </div>

              {w.items.length > 0 && (
                <div style={{ marginBottom: 18 }}>
                  <p className="eyebrow" style={{ marginBottom: 8 }}>
                    PEKERJAAN TERCAKUP
                  </p>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      fontSize: 14,
                      color: "#0a0a0a",
                      lineHeight: 1.75,
                    }}
                  >
                    {w.items.map((it) => (
                      <li key={it.id}>{it.uraian}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Riwayat Klaim Garansi */}
              {w.claims.length > 0 && (
                <div
                  style={{
                    marginBottom: 18,
                    paddingTop: 14,
                    borderTop: "1px solid #e5e5e5",
                  }}
                >
                  <p className="eyebrow" style={{ marginBottom: 10 }}>
                    RIWAYAT PENGAJUAN KLAIM ({w.claims.length})
                  </p>
                  <div className="item-list">
                    {w.claims.map((cl) => (
                      <div key={cl.id} className="item-card" style={{ padding: 14 }}>
                        <div className="item-head">
                          <div style={{ fontSize: 14, fontWeight: 500 }}>
                            {cl.uraian_keluhan}
                          </div>
                          <span
                            className={`badge ${
                              cl.keputusan === "disetujui"
                                ? "badge-success"
                                : cl.keputusan === "ditolak"
                                  ? "badge-danger"
                                  : "badge-warn"
                            }`}
                          >
                            {cl.keputusan === "disetujui"
                              ? "Disetujui"
                              : cl.keputusan === "ditolak"
                                ? "Ditolak"
                                : "Menunggu Pemeriksaan"}
                          </span>
                        </div>
                        <div className="tabular" style={{ fontSize: 12, color: "#525252" }}>
                          Tanggal pengajuan: {formatTanggal(cl.tanggal_klaim)}
                          {cl.catatan ? ` · ${cl.catatan}` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Form Ajukan Klaim Garansi */}
              <div style={{ paddingTop: 14, borderTop: "1px solid #e5e5e5" }}>
                {w.bisa_klaim === false ? (
                  <p className="body-p" style={{ fontSize: 13 }}>
                    {w.status_garansi === "menunggu_serah_terima"
                      ? "Garansi baru aktif dan dapat diklaim setelah kendaraan diserahkan kepada pelanggan."
                      : w.ada_klaim_menunggu
                        ? "Pengajuan klaim garansi Anda sedang menunggu pemeriksaan bengkel."
                        : w.status_garansi === "tanpa_garansi"
                          ? "Nota servis ini tidak memiliki masa garansi aktif."
                          : "Masa berlaku garansi telah berakhir sehingga klaim tidak dapat diajukan."}
                  </p>
                ) : activeClaimWoId === w.work_order_id ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <label
                      className="field-label"
                      htmlFor={`klaim-text-${w.work_order_id}`}
                    >
                      Jelaskan keluhan yang muncul kembali
                    </label>
                    <textarea
                      id={`klaim-text-${w.work_order_id}`}
                      className="textarea"
                      placeholder="Contoh: Bunyi di kaki-kaki depan muncul lagi saat melewati jalan bergelombang."
                      value={keluhanKlaim}
                      onChange={(e) => setKeluhanKlaim(e.target.value)}
                    />
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={submittingClaim || keluhanKlaim.trim().length < 6}
                        onClick={() => handleSubmitClaim(w.work_order_id)}
                      >
                        {submittingClaim ? "Mengirim Klaim..." : "Kirim Pengajuan Klaim"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => {
                          setActiveClaimWoId(null);
                          setKeluhanKlaim("");
                        }}
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setActiveClaimWoId(w.work_order_id);
                      setKeluhanKlaim("");
                    }}
                  >
                    Ajukan Klaim Garansi
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
