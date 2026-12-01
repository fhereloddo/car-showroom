import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MotionChoreography } from "@/components/MotionChoreography";
import { SplitLines } from "@/components/SplitLines";
import {
  EDITORIAL_HISTORY,
  EDITORIAL_PROFILE,
  SITE_CONFIG,
  WORKSHOP_FEATURE,
  assetPath,
  buildWhatsappUnitUrl,
} from "@/lib/content";
import { listKatalogTersedia } from "@/lib/db";

export const dynamic = "force-dynamic";

function formatKm(km: number | null): string {
  if (km == null) return "—";
  return `${km.toLocaleString("id-ID")} km`;
}

export default function HomePage() {
  const units = listKatalogTersedia().slice(0, 4);

  return (
    <MotionChoreography>
      <Navbar />
      <main>
        {/* 1. HERO VIDEO 3D FULL-BLEED + SCROLL ZOOM (SPYKER-INSPIRED) */}
        <section className="hero" data-hero-section aria-label="Pembuka Bandung Oto Butik">
          <video
            className="hero-video"
            data-hero-video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={assetPath("/media/hero-poster.jpg")}
          >
            <source src={assetPath("/media/hero-showcase.mp4")} type="video/mp4" />
          </video>
          <div className="hero-scrim" aria-hidden="true" />

          <div className="hero-content" data-hero-content>
            <div className="container">
              <div className="hero-grid">
                <div className="hero-copy">
                  <p className="eyebrow eyebrow--light" data-hero-fade>
                    GALERI TAMBLONG BANDUNG · PIK 2 JAKARTA
                  </p>
                  <SplitLines
                    as="h1"
                    mode="hero"
                    className="hero-title"
                    lines={["Kurasi mobil Eropa &", "koleksi terpilih."]}
                  />
                  <p className="hero-sub" data-hero-fade>
                    Setiap unit dipilih berdasarkan keutuhan riwayat, presisi mekanikal,
                    dan didukung langsung oleh bengkel spesialis internal kami.
                  </p>
                  <div className="cta-row" data-hero-fade>
                    <Link href="/katalog" className="btn btn-primary">
                      <span>Lihat Katalog Mobil</span>
                      <ArrowRight size={15} className="btn-icon-right" />
                    </Link>
                    <a
                      href={SITE_CONFIG.bengkelUrl}
                      className="btn btn-outline-light"
                    >
                      <span>Masuk Portal Bengkel</span>
                      <ArrowUpRight size={15} className="btn-icon-diag" />
                    </a>
                  </div>
                </div>

                <a
                  href="#profil"
                  className="hero-scroll"
                  data-hero-fade
                  aria-label="Gulir ke profil"
                >
                  <span>Profil &amp; Sejarah</span>
                  <span className="hero-scroll-line" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 2. PROFIL SHOWROOM (SPYKER ASYMMETRIC + CUTLINE TWO-STAGE IMAGE REVEAL) */}
        <section id="profil" className="section-light">
          <div className="container">
            <div className="spyker-spread" data-cutline-group>
              <div className="spyker-col-left">
                <p className="spyker-eyebrow" data-reveal-up>
                  {EDITORIAL_PROFILE.eyebrow}
                </p>
                <SplitLines
                  as="h2"
                  className="spyker-title"
                  lines={["PRESISI &", "KEASLIAN"]}
                />
                <p className="spyker-prose" data-reveal-up>
                  {EDITORIAL_PROFILE.lead}
                </p>

                <div className="spyker-photo-left" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src={assetPath("/media/editorial-detail-rear.jpg")}
                      alt="Detail buritan dan velg tempa unit Eropa kurasi Bandung Oto Butik"
                    />
                  </div>
                </div>
              </div>

              <div className="spyker-col-right">
                <div className="spyker-photo-right" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src={assetPath("/media/editorial-detail-portrait.jpg")}
                      alt="Detail spion karbon, emblem Turbo 4MATIC, dan kaliper rem merah AMG"
                    />
                  </div>
                </div>
                <p className="spyker-caption" data-reveal-up>
                  {EDITORIAL_PROFILE.detailCaption}
                </p>
              </div>
            </div>

            <div className="spyker-spread--reverse" data-cutline-group>
              <div className="spyker-rev-left">
                <div className="spyker-photo-right" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src={assetPath("/media/editorial-detail-front.jpg")}
                      alt="Detail lampu LED depan presisi khas mobil sport Eropa"
                    />
                  </div>
                </div>
                <p className="spyker-caption" data-reveal-up>
                  {EDITORIAL_PROFILE.galleryCaption}
                </p>
              </div>

              <div className="spyker-rev-right">
                <p className="spyker-eyebrow" data-reveal-up>
                  {EDITORIAL_PROFILE.galleryEyebrow}
                </p>
                <SplitLines
                  as="h2"
                  className="spyker-title"
                  style={{ marginBottom: 24 }}
                  lines={["RUANG KURASI", "PRIBADI"]}
                />
                <p
                  className="spyker-prose"
                  style={{ marginBottom: 44, maxWidth: 520 }}
                  data-reveal-up
                >
                  {EDITORIAL_PROFILE.galleryProse}
                </p>
                <div className="spyker-rev-wide" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src={assetPath("/media/showroom-gallery.jpg")}
                      alt="Lantai Galeri Bandung Oto Butik menampilkan unit koleksi Eropa"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pillars-grid" data-stagger-group>
              {EDITORIAL_PROFILE.pillars.map((p) => (
                <div key={p.angka} data-stagger-item>
                  <div className="pillar-num tabular">{p.angka}</div>
                  <h3 className="pillar-title">{p.judul}</h3>
                  <p className="body-p">{p.uraian}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. SEJARAH & PERJALANAN (OBSIDIAN + CUTLINE TWO-STAGE SPREAD) */}
        <section id="sejarah" className="section-dark">
          <div className="container">
            <div className="editorial-split">
              <div>
                <p className="eyebrow eyebrow--light" data-reveal-up>
                  {EDITORIAL_HISTORY.eyebrow}
                </p>
                <SplitLines
                  as="h2"
                  className="display-h2"
                  lines={[
                    "Dari garasi kurasi di jantung Bandung",
                    "menuju dua galeri modern.",
                  ]}
                />
              </div>
              <div data-reveal-up>
                <p
                  className="body-p body-p--light"
                  style={{ fontSize: 17, lineHeight: 1.7 }}
                >
                  {EDITORIAL_HISTORY.intro}
                </p>
              </div>
            </div>

            <div className="sejarah-spread" data-cutline-group>
              <figure className="sejarah-card-1" style={{ margin: 0 }}>
                <div className="sejarah-media" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src={assetPath("/media/unit-slk.jpg")}
                      alt="Koleksi roadster Eropa sejak awal kurasi di Bandung"
                    />
                  </div>
                </div>
                <figcaption className="sejarah-meta">
                  <strong>Kurasi Roadster &amp; Coupe</strong>
                  <span className="tabular">2018</span>
                </figcaption>
              </figure>

              <figure className="sejarah-card-2" style={{ margin: 0 }}>
                <div className="sejarah-media" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src={assetPath("/media/showroom-gallery.jpg")}
                      alt="Lantai Galeri Tamblong Bandung dengan unit koleksi Eropa"
                    />
                  </div>
                </div>
                <figcaption className="sejarah-meta">
                  <strong>Galeri Tamblong · Bandung</strong>
                  <span className="tabular">2021</span>
                </figcaption>
              </figure>

              <figure className="sejarah-card-3" style={{ margin: 0 }}>
                <div className="sejarah-media" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src={assetPath("/media/unit-alphard.jpg")}
                      alt="Fasilitas showroom dan bengkel terintegrasi Bandung Oto Butik"
                    />
                  </div>
                </div>
                <figcaption className="sejarah-meta">
                  <strong>Showroom &amp; Bengkel Terintegrasi</strong>
                  <span className="tabular">2024 – 2026</span>
                </figcaption>
              </figure>
            </div>

            <div className="timeline-grid" data-stagger-group>
              {EDITORIAL_HISTORY.milestones.map((m) => (
                <div key={m.tahun} className="timeline-item" data-stagger-item>
                  <div className="timeline-year tabular">{m.tahun}</div>
                  <h3 className="timeline-title">{m.judul}</h3>
                  <p className="body-p body-p--light">{m.uraian}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. KOLEKSI TERSEDIA PREVIEW (PURE WHITE, HARGA DISEMBUNYIKAN) */}
        <section className="section-light">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow eyebrow--dark" data-reveal-up>
                  KOLEKSI SAAT INI
                </p>
                <SplitLines
                  as="h2"
                  className="display-h2"
                  lines={["Unit terpilih yang siap", "dilihat langsung."]}
                />
              </div>
              <Link href="/katalog" className="btn btn-outline-dark" data-reveal-up>
                <span>Semua Katalog</span>
                <ArrowRight size={15} className="btn-icon-right" />
              </Link>
            </div>

            <div className="units-grid" data-stagger-group>
              {units.map((unit) => (
                <article key={unit.id} className="unit-card" data-stagger-item>
                  <div className="unit-media">
                    <img
                      src={unit.foto}
                      alt={`${unit.merek_tipe} ${unit.tahun ?? ""}`}
                    />
                    <span className="unit-tag">{unit.kategori_label}</span>
                  </div>

                  <div className="unit-body">
                    <h3 className="unit-name">{unit.merek_tipe}</h3>

                    <div className="unit-specs">
                      <div>
                        <div className="spec-label">Tahun</div>
                        <div className="spec-val tabular">{unit.tahun ?? "—"}</div>
                      </div>
                      <div>
                        <div className="spec-label">Jarak Tempuh</div>
                        <div className="spec-val tabular">
                          {formatKm(unit.kilometer)}
                        </div>
                      </div>
                      <div>
                        <div className="spec-label">Galeri</div>
                        <div className="spec-val">{unit.lokasi}</div>
                      </div>
                    </div>

                    <div className="unit-foot">
                      <span className="price-note">Harga berdasarkan permintaan</span>
                      <a
                        href={buildWhatsappUnitUrl(unit.merek_tipe, unit.tahun)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-dark"
                        style={{ height: 40, padding: "0 16px", fontSize: 12 }}
                      >
                        <MessageCircle size={14} />
                        <span>Tanya Harga</span>
                        <ArrowUpRight size={14} className="btn-icon-diag" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. PORTAL BENGKEL SPESIALIS BANNER (OBSIDIAN) */}
        <section className="section-dark">
          <div className="container">
            <div className="workshop-split">
              <div>
                <p className="eyebrow eyebrow--light" data-reveal-up>
                  {WORKSHOP_FEATURE.eyebrow}
                </p>
                <SplitLines
                  as="h2"
                  className="display-h2"
                  lines={[
                    "Perawatan presisi untuk mobil Eropa Anda,",
                    "kini sepenuhnya transparan.",
                  ]}
                />
                <p
                  className="body-p body-p--light"
                  style={{ marginTop: 20 }}
                  data-reveal-up
                >
                  {WORKSHOP_FEATURE.body}
                </p>

                <ul className="workshop-list" data-stagger-group>
                  {WORKSHOP_FEATURE.highlights.map((item) => (
                    <li key={item} data-stagger-item>
                      <Check size={16} color="#60a5fa" strokeWidth={2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="cta-row" data-reveal-up>
                  <a href={SITE_CONFIG.bengkelUrl} className="btn btn-primary">
                    <span>Kunjungi Portal Bengkel</span>
                    <ArrowUpRight size={16} className="btn-icon-diag" />
                  </a>
                </div>
              </div>

              <div className="workshop-img" data-cutline-group>
                <div
                  style={{ position: "relative", width: "100%", height: "100%", background: "#1f1c1b" }}
                  data-cutline-media
                >
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src={assetPath("/media/unit-amg.jpg")}
                      alt="Perawatan mobil Eropa di Bengkel Spesialis Bandung Oto Butik"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </MotionChoreography>
  );
}
