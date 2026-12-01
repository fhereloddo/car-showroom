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
            <div className="footer-brand">BANDUNG OTO BUTIK</div>
            <p className="body-p footer-tagline">
              Galeri kurasi mobil Eropa dan koleksi terpilih, dinaungi bengkel
              spesialis internal.
            </p>
          </div>

          {SITE_CONFIG.showrooms.map((loc) => (
            <div key={loc.kota} data-footer-col>
              <h3 className="footer-heading">{loc.nama}</h3>
              <p className="body-p footer-address">{loc.alamat}</p>
              <p className="body-p footer-hours tabular">{loc.jam}</p>
            </div>
          ))}

          <div data-footer-col>
            <h3 className="footer-heading">Navigasi</h3>
            <div className="footer-links">
              <Link href="/katalog">Koleksi Tersedia</Link>
              <a href={SITE_CONFIG.bengkelUrl} className="footer-ext-link">
                <span>Portal Bengkel</span>
                <ArrowUpRight size={14} aria-hidden="true" />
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
            © {new Date().getFullYear()} {SITE_CONFIG.brand}. Hak cipta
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
