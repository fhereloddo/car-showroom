"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Menu, X } from "lucide-react";
import { BENGKEL_CONFIG } from "@/lib/site-config";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/booking", label: "Booking Servis" },
  { href: "/cek-servis", label: "Cek Status & Estimasi" },
  { href: "/garansi", label: "Cek & Klaim Garansi" },
];

export function BengkelNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="bk-header">
      <div className="container">
        <div className="bk-header-inner">
          <Link href="/" className="bk-brand">
            <span className="bk-brand-main">BANDUNG OTO BUTIK</span>
            <span className="bk-brand-sub">Bengkel Spesialis Eropa</span>
          </Link>

          <nav className="bk-nav" aria-label="Navigasi Portal Bengkel">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`bk-nav-link ${active ? "bk-nav-link--active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="bk-header-actions">
            <a href={BENGKEL_CONFIG.otobutikUrl} className="bk-back-showroom">
              <ArrowLeft size={14} />
              <span>Website Showroom</span>
            </a>
          </div>

          <button
            type="button"
            className="bk-mobile-btn"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="bk-mobile-drawer">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                style={{
                  padding: "10px 0",
                  borderBottom: "1px solid #e5e5e5",
                  fontSize: 15,
                  fontWeight: active ? 600 : 400,
                }}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={BENGKEL_CONFIG.otobutikUrl}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              paddingTop: 8,
              fontSize: 13,
              color: "#525252",
            }}
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Website Showroom</span>
          </a>
        </div>
      )}
    </header>
  );
}
