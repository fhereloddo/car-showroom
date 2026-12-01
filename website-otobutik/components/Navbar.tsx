"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { SITE_CONFIG } from "@/lib/content";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
}

interface NavbarProps {
  solid?: boolean;
}

const MENU_ITEMS = [
  { num: "01", label: "Beranda", href: "/", shape: "1", external: false },
  { num: "02", label: "Profil & Sejarah", href: "/#profil", shape: "2", external: false },
  { num: "03", label: "Katalog Mobil", href: "/katalog", shape: "3", external: false },
  {
    num: "04",
    label: "Portal Bengkel",
    href: SITE_CONFIG.bengkelUrl,
    shape: "4",
    external: true,
  },
  { num: "05", label: "Lokasi & Kontak", href: "/#kontak", shape: "5", external: false },
] as const;

export function Navbar({ solid = false }: NavbarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);
  const [scrolled, setScrolled] = useState(solid);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Scroll transparency state
  useEffect(() => {
    if (solid) {
      setScrolled(true);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [solid]);

  // Body scroll lock & Lenis pause while fullscreen kinetic menu is open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    window.dispatchEvent(new CustomEvent("bob:menu-toggle", { detail: { open: isMenuOpen } }));
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  // Initial GSAP easing + ambient shape hover interactions
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    try {
      if (!gsap.parseEase("main")) {
        CustomEase.create("main", "0.65, 0.01, 0.05, 0.99");
      }
      gsap.defaults({ ease: "main", duration: 0.7 });
    } catch {
      gsap.defaults({ ease: "power2.out", duration: 0.7 });
    }

    const cleanups: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const navWrap = root.querySelector(".nav-overlay-wrapper");
      if (navWrap) {
        gsap.set(navWrap, { display: "none" });
      }

      const menuItems = root.querySelectorAll(".knav-item[data-shape]");
      const shapesContainer = root.querySelector(".ambient-background-shapes");

      menuItems.forEach((item) => {
        const shapeIndex = item.getAttribute("data-shape");
        const shape = shapesContainer?.querySelector(`.bg-shape-${shapeIndex}`);
        if (!shape) return;
        const shapeEls = shape.querySelectorAll(".shape-element");

        const onEnter = () => {
          shapesContainer
            ?.querySelectorAll(".bg-shape")
            .forEach((s) => s.classList.remove("active"));
          shape.classList.add("active");
          gsap.fromTo(
            shapeEls,
            { scale: 0.55, opacity: 0, rotation: -10 },
            {
              scale: 1,
              opacity: 1,
              rotation: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: "back.out(1.7)",
              overwrite: "auto",
            }
          );
        };

        const onLeave = () => {
          gsap.to(shapeEls, {
            scale: 0.85,
            opacity: 0,
            duration: 0.3,
            ease: "power2.in",
            onComplete: () => shape.classList.remove("active"),
            overwrite: "auto",
          });
        };

        item.addEventListener("mouseenter", onEnter);
        item.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          item.removeEventListener("mouseenter", onEnter);
          item.removeEventListener("mouseleave", onLeave);
        });
      });
    }, root);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  // Kinetic Open / Close Timeline
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const navWrap = root.querySelector(".nav-overlay-wrapper");
    const menu = root.querySelector(".menu-content");
    const overlay = root.querySelector(".knav-overlay");
    const bgPanels = root.querySelectorAll(".backdrop-layer");
    const menuLinks = root.querySelectorAll(".knav-link");
    const fadeTargets = root.querySelectorAll("[data-menu-fade]");
    const menuButtonTexts = root.querySelectorAll(".menu-button-text p");
    const menuButtonIcon = root.querySelector(".menu-button-icon");

    const tl = gsap.timeline();

    if (isMenuOpen) {
      navWrap?.setAttribute("data-nav", "open");
      tl.set(navWrap, { display: "block" })
        .set(menu, { xPercent: 0 }, "<")
        .fromTo(menuButtonTexts, { yPercent: 0 }, { yPercent: -100, stagger: 0.14, duration: 0.5 })
        .fromTo(menuButtonIcon, { rotate: 0 }, { rotate: 315, duration: 0.6 }, "<")
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, "<")
        .fromTo(
          bgPanels,
          { xPercent: 101 },
          { xPercent: 0, stagger: 0.11, duration: 0.575 },
          "<"
        )
        .fromTo(
          menuLinks,
          { yPercent: 140, rotate: 8 },
          { yPercent: 0, rotate: 0, stagger: 0.055, duration: 0.65 },
          "<+=0.32"
        );

      if (fadeTargets.length) {
        tl.fromTo(
          fadeTargets,
          { autoAlpha: 0, yPercent: 40 },
          { autoAlpha: 1, yPercent: 0, stagger: 0.04, duration: 0.5, clearProps: "transform" },
          "<+=0.18"
        );
      }
    } else {
      navWrap?.setAttribute("data-nav", "closed");
      tl.to(overlay, { autoAlpha: 0, duration: 0.4 })
        .to(menu, { xPercent: 115, duration: 0.55 }, "<")
        .to(menuButtonTexts, { yPercent: 0, duration: 0.45 }, "<")
        .to(menuButtonIcon, { rotate: 0, duration: 0.5 }, "<")
        .set(navWrap, { display: "none" });
    }

    return () => {
      tl.kill();
    };
  }, [isMenuOpen]);

  // Escape key closes menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMenuOpen) setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMenuOpen]);

  const toggleMenu = () => setIsMenuOpen((v) => !v);
  const closeMenu = () => setIsMenuOpen(false);

  const headerTone = isMenuOpen
    ? "nav-bar--menu-open"
    : scrolled
      ? "nav-bar--solid"
      : "nav-bar--transparent";

  return (
    <div ref={containerRef}>
      <header className={`nav-bar ${headerTone}`}>
        <div className="nav-inner">
          <div className="nav-left">
            <Link href="/" className="nav-brand" onClick={closeMenu}>
              BANDUNG OTO BUTIK
            </Link>
          </div>

          <div className="nav-right">
            <button
              type="button"
              className="knav-trigger"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            >
              <div className="menu-button-text">
                <p>Menu</p>
                <p>Tutup</p>
              </div>
              <div className="knav-icon-wrap" aria-hidden="true">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="menu-button-icon"
                >
                  <path
                    d="M7.33333 16L7.33333 0L8.66667 0L8.66667 16L7.33333 16Z"
                    fill="currentColor"
                  />
                  <path
                    d="M16 8.66667L0 8.66667L0 7.33333L16 7.33333L16 8.66667Z"
                    fill="currentColor"
                  />
                  <path
                    d="M6 7.33333L7.33333 7.33333L7.33333 6C7.33333 6.73637 6.73638 7.33333 6 7.33333Z"
                    fill="currentColor"
                  />
                  <path
                    d="M10 7.33333L8.66667 7.33333L8.66667 6C8.66667 6.73638 9.26362 7.33333 10 7.33333Z"
                    fill="currentColor"
                  />
                  <path
                    d="M6 8.66667L7.33333 8.66667L7.33333 10C7.33333 9.26362 6.73638 8.66667 6 8.66667Z"
                    fill="currentColor"
                  />
                  <path
                    d="M10 8.66667L8.66667 8.66667L8.66667 10C8.66667 9.26362 9.26362 8.66667 10 8.66667Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Kinetic Fullscreen Navigation Overlay (GSAP) */}
      <div data-nav="closed" className="nav-overlay-wrapper" aria-hidden={!isMenuOpen}>
        <div className="knav-overlay" onClick={closeMenu} />

        <nav className="menu-content" aria-label="Menu utama">
          <div className="menu-bg" aria-hidden="true">
            <div className="backdrop-layer first" />
            <div className="backdrop-layer second" />
            <div className="backdrop-layer third" />

            {/* On-brand ambient geometric shapes (monochrome + #2563EB accent) */}
            <div className="ambient-background-shapes">
              {/* Shape 1: Precision concentric & floating circles */}
              <svg className="bg-shape bg-shape-1" viewBox="0 0 400 400" fill="none">
                <circle className="shape-element" cx="90" cy="120" r="44" fill="rgba(37,99,235,0.22)" />
                <circle className="shape-element" cx="300" cy="95" r="64" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
                <circle className="shape-element" cx="210" cy="295" r="82" fill="rgba(255,255,255,0.05)" />
                <circle className="shape-element" cx="340" cy="275" r="28" fill="rgba(37,99,235,0.18)" />
              </svg>

              {/* Shape 2: Aerodynamic contour waves */}
              <svg className="bg-shape bg-shape-2" viewBox="0 0 400 400" fill="none">
                <path
                  className="shape-element"
                  d="M0 190 Q100 105, 200 190 T 400 190"
                  stroke="rgba(37,99,235,0.24)"
                  strokeWidth="44"
                  fill="none"
                />
                <path
                  className="shape-element"
                  d="M0 275 Q100 190, 200 275 T 400 275"
                  stroke="rgba(255,255,255,0.09)"
                  strokeWidth="26"
                  fill="none"
                />
              </svg>

              {/* Shape 3: Precision iso-grid dots */}
              <svg className="bg-shape bg-shape-3" viewBox="0 0 400 400" fill="none">
                <circle className="shape-element" cx="60" cy="60" r="7" fill="rgba(255,255,255,0.22)" />
                <circle className="shape-element" cx="155" cy="60" r="7" fill="rgba(37,99,235,0.38)" />
                <circle className="shape-element" cx="250" cy="60" r="7" fill="rgba(255,255,255,0.18)" />
                <circle className="shape-element" cx="345" cy="60" r="7" fill="rgba(37,99,235,0.32)" />
                <circle className="shape-element" cx="105" cy="155" r="10" fill="rgba(37,99,235,0.30)" />
                <circle className="shape-element" cx="200" cy="155" r="10" fill="rgba(255,255,255,0.16)" />
                <circle className="shape-element" cx="295" cy="155" r="10" fill="rgba(37,99,235,0.28)" />
                <circle className="shape-element" cx="60" cy="250" r="9" fill="rgba(255,255,255,0.18)" />
                <circle className="shape-element" cx="155" cy="250" r="9" fill="rgba(37,99,235,0.32)" />
                <circle className="shape-element" cx="250" cy="250" r="9" fill="rgba(255,255,255,0.22)" />
                <circle className="shape-element" cx="345" cy="250" r="9" fill="rgba(37,99,235,0.30)" />
                <circle className="shape-element" cx="105" cy="340" r="6" fill="rgba(255,255,255,0.20)" />
                <circle className="shape-element" cx="200" cy="340" r="6" fill="rgba(37,99,235,0.35)" />
                <circle className="shape-element" cx="295" cy="340" r="6" fill="rgba(255,255,255,0.16)" />
              </svg>

              {/* Shape 4: Precision workshop rings */}
              <svg className="bg-shape bg-shape-4" viewBox="0 0 400 400" fill="none">
                <circle className="shape-element" cx="200" cy="200" r="135" stroke="rgba(37,99,235,0.24)" strokeWidth="18" />
                <circle className="shape-element" cx="200" cy="200" r="82" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
                <circle className="shape-element" cx="200" cy="200" r="26" fill="rgba(37,99,235,0.25)" />
              </svg>

              {/* Shape 5: Diagonal architectural lines */}
              <svg className="bg-shape bg-shape-5" viewBox="0 0 400 400" fill="none">
                <line className="shape-element" x1="0" y1="100" x2="300" y2="400" stroke="rgba(37,99,235,0.24)" strokeWidth="26" />
                <line className="shape-element" x1="100" y1="0" x2="400" y2="300" stroke="rgba(255,255,255,0.11)" strokeWidth="20" />
                <line className="shape-element" x1="205" y1="0" x2="400" y2="195" stroke="rgba(37,99,235,0.18)" strokeWidth="14" />
              </svg>
            </div>
          </div>

          <div className="menu-content-wrapper">
            <ul className="knav-list">
              {MENU_ITEMS.map((item) => (
                <li key={item.num} className="knav-item" data-shape={item.shape}>
                  {item.external ? (
                    <a href={item.href} className="knav-link" onClick={closeMenu}>
                      <span className="knav-num tabular">{item.num}</span>
                      <span className="knav-link-text">{item.label}</span>
                      <ArrowUpRight className="knav-ext-icon" size={24} strokeWidth={1.5} />
                      <div className="knav-hover-bg" />
                    </a>
                  ) : (
                    <Link href={item.href} className="knav-link" onClick={closeMenu}>
                      <span className="knav-num tabular">{item.num}</span>
                      <span className="knav-link-text">{item.label}</span>
                      <div className="knav-hover-bg" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            <div className="knav-footer" data-menu-fade>
              <div>
                <div className="knav-footer-label">Galeri Showroom</div>
                <div>Tamblong Bandung · PIK 2 Jakarta</div>
              </div>
              <div>
                <div className="knav-footer-label">Konsultasi WhatsApp</div>
                <div className="tabular">{SITE_CONFIG.whatsappDisplay}</div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}
