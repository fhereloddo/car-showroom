import { ArrowUpRight, MessageCircle } from "lucide-react";
import type { KatalogUnit } from "@/lib/db";
import { KATALOG_COPY, buildWhatsappUnitUrl, formatKm } from "@/lib/content";

interface UnitCardBodyProps {
  unit: KatalogUnit;
  headingAs?: "h2" | "h3";
  ctaTone?: "dark" | "primary";
}

export function UnitCardBody({
  unit,
  headingAs: Heading = "h3",
  ctaTone = "dark",
}: UnitCardBodyProps) {
  return (
    <>
      <div className="unit-media">
        <img src={unit.foto} alt={`${unit.merek_tipe} ${unit.tahun ?? ""}`.trim()} />
        <span className="unit-tag">{unit.kategori_label}</span>
      </div>

      <div className="unit-body">
        <Heading className="unit-name">{unit.merek_tipe}</Heading>

        <div className="unit-specs">
          <div>
            <div className="spec-label">Tahun</div>
            <div className="spec-val tabular">{unit.tahun ?? "—"}</div>
          </div>
          <div>
            <div className="spec-label">Odometer</div>
            <div className="spec-val tabular">{formatKm(unit.kilometer)}</div>
          </div>
          <div>
            <div className="spec-label">Galeri</div>
            <div className="spec-val">{unit.lokasi}</div>
          </div>
        </div>

        <div className="unit-foot">
          <span className="price-note">{KATALOG_COPY.priceNote}</span>
          <a
            href={buildWhatsappUnitUrl(unit.merek_tipe, unit.tahun)}
            target="_blank"
            rel="noreferrer"
            aria-label={`${KATALOG_COPY.askPriceLabel} ${unit.merek_tipe} via WhatsApp`}
            className={`btn btn-card ${ctaTone === "primary" ? "btn-primary" : "btn-dark"}`}
          >
            <MessageCircle size={14} aria-hidden="true" />
            <span>{KATALOG_COPY.askPriceLabel}</span>
            <ArrowUpRight size={14} className="btn-icon-diag" aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  );
}
