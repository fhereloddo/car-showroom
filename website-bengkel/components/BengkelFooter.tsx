import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BENGKEL_CONFIG } from "@/lib/site-config";

export function BengkelFooter() {
  return (
    <footer className="bk-footer">
      <div className="container">
        <div className="bk-footer-grid">
          <div>
            <div className="bk-brand-main" style={{ marginBottom: 10 }}>
              BENGKEL BANDUNG OTO BUTIK
            </div>
            <p className="body-p" style={{ maxWidth: 380 }}>
              Divisi perawatan dan diagnostik mobil Eropa dengan standar estimasi
              transparan, persetujuan langsung di web, dan garansi resmi.
            </p>
          </div>

          <div>
            <p className="eyebrow" style={{ marginBottom: 12 }}>
              Layanan Pelanggan
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 14 }}>
              <Link href="/booking">Booking Jadwal Servis</Link>
              <Link href="/cek-servis">Cek Status &amp; Setujui Estimasi</Link>
              <Link href="/garansi">Cek &amp; Ajukan Klaim Garansi</Link>
            </div>
          </div>

          <div>
            <p className="eyebrow" style={{ marginBottom: 12 }}>
              Lokasi Bengkel
            </p>
            <p className="body-p" style={{ marginBottom: 6 }}>
              {BENGKEL_CONFIG.alamat}
            </p>
            <p className="body-p tabular" style={{ fontSize: 13, marginBottom: 10 }}>
              {BENGKEL_CONFIG.jamOperasional}
            </p>
            <a
              href={BENGKEL_CONFIG.otobutikUrl}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              <span>Kunjungi Showroom Bandung Oto Butik</span>
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        <div className="bk-footer-bottom">
          <div>© {new Date().getFullYear()} {BENGKEL_CONFIG.brand}.</div>
          <div>WhatsApp Bengkel: {BENGKEL_CONFIG.whatsappDisplay}</div>
        </div>
      </div>
    </footer>
  );
}
