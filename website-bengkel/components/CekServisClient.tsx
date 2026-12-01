"use client";

import { useState } from "react";
import { Check, CheckCircle2, Search, X, XCircle } from "lucide-react";
import {
  IS_STATIC_DEMO,
  JAM_SLOT_LABEL,
  WO_STEPS,
  formatRupiah,
  formatTanggal,
} from "@/lib/site-config";
import { demoApproveItem, demoLookupServis } from "@/lib/demo-store";

interface WoItem {
  id: number;
  uraian: string;
  kategori_nama: string;
  harga_jasa: number;
  harga_part_estimasi: number | null;
  subtotal: number;
  status_harga: string;
  status_persetujuan: string;
  alasan_penolakan: string | null;
  status_kerja: string;
  mekanik_nama: string | null;
}

interface WorkOrderRecord {
  id: number;
  nomor_wo: string;
  status: string;
  status_label: string;
  dapat_persetujuan: boolean;
  nomor_polisi: string;
  merek_tipe: string;
  tahun: number | null;
  nama_pelanggan: string;
  odometer_masuk: number;
  keluhan_awal: string;
  total_disetujui: number;
  total_dp: number;
  sisa_tagihan: number;
  created_at: string;
  items: WoItem[];
}

interface BookingRecord {
  id: number;
  kode_booking: string;
  nama_pelanggan: string;
  nomor_polisi: string;
  merek_tipe: string;
  tahun: number | null;
  kategori_nama: string | null;
  tanggal_kunjungan: string;
  jam_kunjungan: string;
  keluhan: string;
  status: string;
  status_label: string;
}

const KERJA_LABEL: Record<string, string> = {
  antre: "Menunggu",
  ditugaskan: "Mekanik Ditugaskan",
  dikerjakan: "Sedang Dikerjakan",
  selesai: "Selesai",
  gagal: "Kendala",
};

export function CekServisClient() {
  const [plat, setPlat] = useState("");
  const [hp4, setHp4] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [workOrders, setWorkOrders] = useState<WorkOrderRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [searched, setSearched] = useState(false);

  // State untuk penolakan dengan alasan opsional
  const [rejectingItemId, setRejectingItemId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busyItemId, setBusyItemId] = useState<number | null>(null);

  async function runLookup(targetPlat: string, targetHp4: string) {
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      if (IS_STATIC_DEMO) {
        const res = demoLookupServis(targetPlat, targetHp4);
        setSearched(true);
        if (!res.ok) {
          setWorkOrders([]);
          setBookings([]);
          setError(res.error);
          return;
        }
        setWorkOrders(res.work_orders);
        setBookings(res.bookings);
        return;
      }

      const res = await fetch("/api/cek-servis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomor_polisi: targetPlat,
          hp4: targetHp4,
        }),
      });
      const data = await res.json();
      setSearched(true);
      if (!res.ok) {
        setWorkOrders([]);
        setBookings([]);
        setError(data.error || "Data kendaraan tidak ditemukan.");
        return;
      }
      setWorkOrders(data.work_orders || []);
      setBookings(data.bookings || []);
    } catch {
      setError("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    void runLookup(plat, hp4);
  }

  async function handleApproval(
    workOrderId: number,
    itemId: number,
    keputusan: "disetujui" | "ditolak",
    alasan?: string
  ) {
    setError(null);
    setNotice(null);
    setBusyItemId(itemId);
    try {
      let data: {
        error?: string;
        total_disetujui: number;
        sisa_tagihan: number;
        status_persetujuan: string;
        alasan_penolakan: string | null;
      };
      if (IS_STATIC_DEMO) {
        const res = demoApproveItem(workOrderId, itemId, keputusan, alasan);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        data = res;
      } else {
        const res = await fetch("/api/cek-servis/persetujuan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nomor_polisi: plat,
            hp4,
            work_order_id: workOrderId,
            item_id: itemId,
            keputusan,
            alasan_penolakan: alasan,
          }),
        });
        data = await res.json();
        if (!res.ok) {
          setError(data.error || "Gagal memperbarui persetujuan.");
          return;
        }
      }

      setWorkOrders((prev) =>
        prev.map((wo) => {
          if (wo.id !== workOrderId) return wo;
          return {
            ...wo,
            total_disetujui: data.total_disetujui,
            sisa_tagihan: data.sisa_tagihan,
            items: wo.items.map((it) =>
              it.id === itemId
                ? {
                    ...it,
                    status_persetujuan: data.status_persetujuan,
                    alasan_penolakan: data.alasan_penolakan,
                  }
                : it
            ),
          };
        })
      );

      setRejectingItemId(null);
      setRejectReason("");
      setNotice(
        keputusan === "disetujui"
          ? "Item estimasi berhasil disetujui. Total estimasi bengkel telah diperbarui."
          : "Item estimasi ditandai ditolak. Tim bengkel tidak akan mengerjakan item tersebut."
      );
    } catch {
      setError("Gagal mengirim keputusan. Silakan coba lagi.");
    } finally {
      setBusyItemId(null);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <form className="panel" onSubmit={handleSearch}>
        <div className="lookup-bar">
          <div className="field">
            <label className="field-label" htmlFor="cek-plat">
              Plat Nomor Kendaraan
            </label>
            <input
              id="cek-plat"
              className="input"
              required
              placeholder="Contoh: D 887 SNT"
              value={plat}
              onChange={(e) => setPlat(e.target.value.toUpperCase())}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="cek-hp4">
              4 Digit Terakhir Nomor HP
            </label>
            <input
              id="cek-hp4"
              className="input tabular"
              required
              maxLength={4}
              inputMode="numeric"
              placeholder="Contoh: 0202"
              value={hp4}
              onChange={(e) => setHp4(e.target.value.replace(/\D/g, "").slice(0, 4))}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Search size={15} />
            <span>{loading ? "Mencari..." : "Periksa Status"}</span>
          </button>
        </div>

        <p className="body-p" style={{ fontSize: 12, marginTop: 12 }}>
          Verifikasi cepat menggunakan plat nomor dan 4 angka terakhir nomor HP yang
          terdaftar saat penerimaan atau booking.
        </p>
      </form>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

      {/* Daftar Booking Online (jika ada) */}
      {bookings.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <p className="eyebrow" style={{ margin: 0 }}>
            JADWAL BOOKING ONLINE
          </p>
          {bookings.map((bk) => (
            <div key={bk.id} className="panel">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "center",
                }}
              >
                <div>
                  <div className="tabular" style={{ fontSize: 13, color: "#525252" }}>
                    Kode Booking: <strong>{bk.kode_booking}</strong>
                  </div>
                  <h3 style={{ margin: "4px 0 0", fontSize: 19, fontWeight: 500 }}>
                    {bk.merek_tipe} · {bk.nomor_polisi}
                  </h3>
                </div>
                <span
                  className={`badge ${
                    bk.status === "masuk_wo"
                      ? "badge-success"
                      : bk.status === "batal"
                        ? "badge-danger"
                        : "badge-accent"
                  }`}
                >
                  {bk.status_label}
                </span>
              </div>
              <p className="body-p" style={{ marginTop: 12, fontSize: 14 }}>
                Jadwal:{" "}
                <strong className="tabular">
                  {formatTanggal(bk.tanggal_kunjungan)}
                </strong>{" "}
                · {JAM_SLOT_LABEL[bk.jam_kunjungan] ?? bk.jam_kunjungan}
                {bk.kategori_nama ? ` · ${bk.kategori_nama}` : ""}
              </p>
              <p className="body-p" style={{ marginTop: 6, fontSize: 14 }}>
                Keluhan: {bk.keluhan}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Daftar Work Order Bengkel */}
      {workOrders.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {workOrders.map((wo) => {
            const currentIdx = WO_STEPS.findIndex((s) => s.key === wo.status);
            return (
              <article key={wo.id} className="panel">
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 14,
                    paddingBottom: 18,
                    borderBottom: "1px solid #e5e5e5",
                  }}
                >
                  <div>
                    <div className="tabular" style={{ fontSize: 12, color: "#525252" }}>
                      {wo.nomor_wo} · Masuk {formatTanggal(wo.created_at)}
                    </div>
                    <h2 style={{ margin: "4px 0 4px", fontSize: 22, fontWeight: 500 }}>
                      {wo.merek_tipe} ({wo.nomor_polisi})
                    </h2>
                    <div style={{ fontSize: 13, color: "#525252" }}>
                      Pemilik: {wo.nama_pelanggan} · Odometer masuk:{" "}
                      <span className="tabular">
                        {wo.odometer_masuk.toLocaleString("id-ID")} km
                      </span>
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      wo.status === "selesai" || wo.status === "diserahkan"
                        ? "badge-success"
                        : wo.status === "batal"
                          ? "badge-danger"
                          : "badge-accent"
                    }`}
                  >
                    {wo.status_label}
                  </span>
                </div>

                {/* Progress Stepper */}
                {wo.status !== "batal" && (
                  <div className="stepper" aria-label="Tahapan servis">
                    {WO_STEPS.map((step, idx) => {
                      const isDone = currentIdx > idx;
                      const isActive = currentIdx === idx;
                      return (
                        <div key={step.key} className="stepper-node">
                          <div
                            className={`stepper-bar ${
                              isActive
                                ? "stepper-bar--active"
                                : isDone
                                  ? "stepper-bar--done"
                                  : ""
                            }`}
                          />
                          <span
                            className={`stepper-label ${
                              isActive ? "stepper-label--active" : ""
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div style={{ fontSize: 14, color: "#525252", marginBottom: 16 }}>
                  <strong style={{ color: "#0a0a0a" }}>Keluhan awal:</strong>{" "}
                  {wo.keluhan_awal}
                </div>

                {/* Ringkasan Biaya */}
                <div className="summary-row">
                  <div className="summary-box">
                    <div className="summary-label">Total Disetujui</div>
                    <div className="summary-val tabular">
                      {formatRupiah(wo.total_disetujui)}
                    </div>
                  </div>
                  <div className="summary-box">
                    <div className="summary-label">Uang Muka (DP)</div>
                    <div className="summary-val tabular">
                      {formatRupiah(wo.total_dp)}
                    </div>
                  </div>
                  <div className="summary-box">
                    <div className="summary-label">Sisa Tagihan</div>
                    <div className="summary-val tabular">
                      {formatRupiah(wo.sisa_tagihan)}
                    </div>
                  </div>
                </div>

                {/* Daftar Item Pekerjaan & Tombol Persetujuan Langsung */}
                <div style={{ marginTop: 8 }}>
                  <p className="eyebrow" style={{ marginBottom: 12 }}>
                    RINCIAN PEKERJAAN &amp; PERSETUJUAN ESTIMASI ({wo.items.length})
                  </p>

                  {wo.items.length === 0 ? (
                    <p className="body-p" style={{ fontSize: 14 }}>
                      Mekanik sedang melakukan pemeriksaan awal. Rincian estimasi akan
                      tampil di sini setelah diagnosa selesai.
                    </p>
                  ) : (
                    <div className="item-list">
                      {wo.items.map((it) => {
                        const isBusy = busyItemId === it.id;
                        const lockedWork = ["dikerjakan", "selesai"].includes(
                          it.status_kerja
                        );
                        return (
                          <div key={it.id} className="item-card">
                            <div className="item-head">
                              <div>
                                <div
                                  style={{
                                    fontSize: 11,
                                    color: "#525252",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.08em",
                                    marginBottom: 4,
                                  }}
                                >
                                  {it.kategori_nama} ·{" "}
                                  {KERJA_LABEL[it.status_kerja] ?? it.status_kerja}
                                  {it.mekanik_nama ? ` · ${it.mekanik_nama}` : ""}
                                </div>
                                <div style={{ fontSize: 16, fontWeight: 500 }}>
                                  {it.uraian}
                                </div>
                              </div>

                              <span
                                className={`badge ${
                                  it.status_persetujuan === "disetujui"
                                    ? "badge-success"
                                    : it.status_persetujuan === "ditolak"
                                      ? "badge-danger"
                                      : "badge-warn"
                                }`}
                              >
                                {it.status_persetujuan === "disetujui" && (
                                  <CheckCircle2 size={12} />
                                )}
                                {it.status_persetujuan === "ditolak" && (
                                  <XCircle size={12} />
                                )}
                                <span>
                                  {it.status_persetujuan === "disetujui"
                                    ? "Disetujui"
                                    : it.status_persetujuan === "ditolak"
                                      ? "Ditolak"
                                      : "Menunggu Persetujuan"}
                                </span>
                              </span>
                            </div>

                            <div className="item-costs tabular">
                              <span>Jasa: {formatRupiah(it.harga_jasa)}</span>
                              <span>
                                Suku cadang:{" "}
                                {it.status_harga === "belum_diketahui" &&
                                it.harga_part_estimasi == null
                                  ? "Menunggu konfirmasi harga part"
                                  : formatRupiah(it.harga_part_estimasi ?? 0)}
                              </span>
                              <span style={{ color: "#0a0a0a", fontWeight: 600 }}>
                                Subtotal: {formatRupiah(it.subtotal)}
                              </span>
                            </div>

                            {it.alasan_penolakan && (
                              <div
                                style={{
                                  fontSize: 13,
                                  color: "#b42318",
                                  background: "#fef3f2",
                                  padding: "8px 12px",
                                  borderRadius: 4,
                                }}
                              >
                                Alasan penolakan: {it.alasan_penolakan}
                              </div>
                            )}

                            {wo.dapat_persetujuan && !lockedWork && (
                              <div className="item-actions">
                                {rejectingItemId === it.id ? (
                                  <div
                                    style={{
                                      width: "100%",
                                      display: "flex",
                                      flexWrap: "wrap",
                                      gap: 8,
                                      alignItems: "center",
                                    }}
                                  >
                                    <input
                                      className="input"
                                      style={{ flex: 1, minWidth: 220, height: 38 }}
                                      placeholder="Alasan penolakan (opsional, mis. tunda bulan depan)"
                                      value={rejectReason}
                                      onChange={(e) => setRejectReason(e.target.value)}
                                    />
                                    <button
                                      type="button"
                                      className="btn btn-reject"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleApproval(
                                          wo.id,
                                          it.id,
                                          "ditolak",
                                          rejectReason
                                        )
                                      }
                                    >
                                      Konfirmasi Tolak
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-outline"
                                      style={{ height: 36, padding: "0 12px", fontSize: 12 }}
                                      onClick={() => {
                                        setRejectingItemId(null);
                                        setRejectReason("");
                                      }}
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    {it.status_persetujuan !== "disetujui" && (
                                      <button
                                        type="button"
                                        className="btn btn-approve"
                                        disabled={isBusy}
                                        onClick={() =>
                                          handleApproval(wo.id, it.id, "disetujui")
                                        }
                                      >
                                        <Check size={14} />
                                        <span>
                                          {isBusy ? "Menyimpan..." : "Setujui Pekerjaan"}
                                        </span>
                                      </button>
                                    )}
                                    {it.status_persetujuan !== "ditolak" && (
                                      <button
                                        type="button"
                                        className="btn btn-reject"
                                        disabled={isBusy}
                                        onClick={() => {
                                          setRejectingItemId(it.id);
                                          setRejectReason("");
                                        }}
                                      >
                                        <X size={14} />
                                        <span>Tolak Pekerjaan</span>
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!searched && (
        <div className="panel-subtle">
          <p className="eyebrow" style={{ marginBottom: 8 }}>
            TRANSPARANSI ESTIMASI
          </p>
          <p className="body-p" style={{ fontSize: 14 }}>
            Setelah mekanik menyelesaikan pemeriksaan, Anda dapat meninjau setiap item
            pekerjaan beserta estimasi biaya jasa dan suku cadangnya, lalu menekan{" "}
            <strong>Setujui</strong> atau <strong>Tolak</strong> secara langsung tanpa
            perlu menelepon bengkel.
          </p>
        </div>
      )}
    </div>
  );
}
