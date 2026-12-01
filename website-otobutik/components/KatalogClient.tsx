"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { KatalogUnit } from "@/lib/db";
import { EASE_LUXURY, KATALOG_COPY } from "@/lib/content";
import { UnitCardBody } from "@/components/UnitCard";

interface KatalogClientProps {
  initialUnits: KatalogUnit[];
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
          <Search size={16} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder={KATALOG_COPY.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Cari unit mobil"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter lokasi galeri">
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

      <p className="katalog-count tabular">
        <strong>{filtered.length}</strong> unit tersedia · {KATALOG_COPY.priceNote} melalui
        konsultan kami.
      </p>

      {filtered.length === 0 ? (
        <div className="katalog-empty">
          <p className="katalog-empty-title">{KATALOG_COPY.emptyTitle}</p>
          <p className="body-p">{KATALOG_COPY.emptyBody}</p>
        </div>
      ) : (
        <div className="units-grid units-grid--katalog">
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
                <UnitCardBody unit={unit} headingAs="h2" ctaTone="primary" />
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}
