import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  MODEL_ATTRIBUTION,
  SITE_CONFIG,
  buildWhatsappGeneralUrl,
} from "@/lib/content";

export function Footer() {
  return (
    <footer id="kontak" className="footer" data-footer-reveal>
      <div className="container">
        <div className="footer-rule" data-draw-line />
        <div className="footer-grid">
          <div data-footer-col>
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                marginBottom: 14,
              }}
            >
              BANDUNG OTO BUTIK
            </div>
            <p className="body-p" style={{ maxWidth: 320 }}>
              Kurasi mobil Eropa, sport, dan executive pilihan dengan dukungan
              bengkel spesialis internal.
            </p>
          </div>

          {SITE_CONFIG.showrooms.map((loc) => (
            <div key={loc.kota} data-footer-col>
              <h3 className="footer-heading">{loc.nama}</h3>
              <p className="body-p" style={{ marginBottom: 8 }}>
                {loc.alamat}
              </p>
              <p className="body-p tabular" style={{ fontSize: 13 }}>
                {loc.jam}
              </p>
            </div>
          ))}

          <div data-footer-col>
            <h3 className="footer-heading">Akses Cepat</h3>
            <div className="footer-links">
              <Link href="/katalog">Katalog Mobil Tersedia</Link>
              <a
                href={SITE_CONFIG.bengkelUrl}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <span>Portal Website Bengkel</span>
                <ArrowUpRight size={14} />
              </a>
              <a
                href={buildWhatsappGeneralUrl()}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp {SITE_CONFIG.whatsappDisplay}
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom" data-footer-col>
          <div>
            © {new Date().getFullYear()} {SITE_CONFIG.brand}. Seluruh hak
            dilindungi.
          </div>
          <div className="footer-credit">
            <a href={MODEL_ATTRIBUTION.url} target="_blank" rel="noreferrer">
              {MODEL_ATTRIBUTION.text}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
