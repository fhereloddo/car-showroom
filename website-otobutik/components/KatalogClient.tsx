"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, MessageCircle, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { KatalogUnit } from "@/lib/db";
import { buildWhatsappUnitUrl } from "@/lib/content";

const EASE_LUXURY = [0.65, 0.01, 0.05, 0.99] as const;

interface KatalogClientProps {
  initialUnits: KatalogUnit[];
}

function formatKm(km: number | null): string {
  if (km == null) return "—";
  return `${km.toLocaleString("id-ID")} km`;
}

export function KatalogClient({ initialUnits }: KatalogClientProps) {
  const [query, setQuery] = useState("");
  const [lokasi, setLokasi] = useState<string>("SEMUA");

  const lokasiOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const u of initialUnits) {
      map.set(u.lokasi_kode, u.lokasi);
    }
    return [
      { kode: "SEMUA", label: "Semua Galeri" },
      ...Array.from(map.entries()).map(([kode, label]) => ({ kode, label })),
    ];
  }, [initialUnits]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialUnits.filter((u) => {
      if (lokasi !== "SEMUA" && u.lokasi_kode !== lokasi) return false;
      if (
        q &&
        !u.merek_tipe.toLowerCase().includes(q) &&
        !String(u.tahun ?? "").includes(q) &&
        !u.lokasi.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [initialUnits, query, lokasi]);

  return (
    <>
      <div className="filter-bar">
        <div className="search-wrap">
          <Search
            size={16}
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#737373",
              pointerEvents: "none",
            }}
          />
          <input
            type="search"
            className="search-input"
            placeholder="Cari merek, model, atau tahun..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Cari unit mobil"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter lokasi showroom">
          {lokasiOptions.map((opt) => (
            <button
              key={opt.kode}
              type="button"
              onClick={() => setLokasi(opt.kode)}
              className={`pill-btn ${lokasi === opt.kode ? "pill-btn--active" : ""}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          marginTop: 20,
          fontSize: 13,
          color: "#525252",
        }}
        className="tabular"
      >
        Menampilkan <strong>{filtered.length}</strong> unit tersedia · Informasi harga
        diberikan secara personal melalui tim konsultan kami.
      </div>

      {filtered.length === 0 ? (
        <div
          style={{
            marginTop: 40,
            padding: "56px 24px",
            border: "1px solid #e5e5e5",
            borderRadius: 4,
            textAlign: "center",
          }}
        >
          <p style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 500 }}>
            Tidak ada unit yang cocok dengan pencarian Anda.
          </p>
          <p className="body-p">
            Coba kata kunci lain atau hubungi tim kami untuk permintaan unit khusus.
          </p>
        </div>
      ) : (
        <div className="units-grid" style={{ marginTop: 32 }}>
          <AnimatePresence mode="popLayout">
            {filtered.map((unit, idx) => (
              <motion.article
                key={unit.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{
                  duration: 0.48,
                  delay: Math.min(idx * 0.06, 0.3),
                  ease: EASE_LUXURY,
                }}
                className="unit-card"
              >
                <div className="unit-media">
                  <img
                    src={unit.foto}
                    alt={`${unit.merek_tipe} ${unit.tahun ?? ""}`}
                  />
                  <span className="unit-tag">{unit.kategori_label}</span>
                </div>

                <div className="unit-body">
                  <div className="unit-title-row">
                    <h2 className="unit-name">{unit.merek_tipe}</h2>
                  </div>

                  <div className="unit-specs">
                    <div>
                      <div className="spec-label">Tahun</div>
                      <div className="spec-val tabular">{unit.tahun ?? "—"}</div>
                    </div>
                    <div>
                      <div className="spec-label">Jarak Tempuh</div>
                      <div className="spec-val tabular">{formatKm(unit.kilometer)}</div>
                    </div>
                    <div>
                      <div className="spec-label">Lokasi Galeri</div>
                      <div className="spec-val">{unit.lokasi}</div>
                    </div>
                  </div>

                  <div className="unit-foot">
                    <span className="price-note">Harga berdasarkan permintaan</span>
                    <a
                      href={buildWhatsappUnitUrl(unit.merek_tipe, unit.tahun)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary"
                      style={{ height: 42, padding: "0 18px", fontSize: 12 }}
                    >
                      <MessageCircle size={15} />
                      <span>Tanya Harga via WhatsApp</span>
                      <ArrowUpRight size={14} className="btn-icon-diag" />
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}
