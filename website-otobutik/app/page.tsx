import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MotionChoreography } from "@/components/MotionChoreography";
import { SplitLines } from "@/components/SplitLines";
import { UnitCardBody } from "@/components/UnitCard";
import {
  COLLECTION_PREVIEW,
  EDITORIAL_HISTORY,
  EDITORIAL_PROFILE,
  HERO_CONTENT,
  SITE_CONFIG,
  WORKSHOP_FEATURE,
} from "@/lib/content";
import { listKatalogTersedia } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const units = listKatalogTersedia().slice(0, 4);

  return (
    <MotionChoreography>
      <Navbar />
      <main>
        {/* 1. HERO VIDEO 3D FULL-BLEED + SCROLL ZOOM */}
        <section className="hero" data-hero-section aria-label="Pembuka Bandung Oto Butik">
          <video
            className="hero-video"
            data-hero-video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/media/hero-poster.jpg"
          >
            <source src="/media/hero-showcase.mp4" type="video/mp4" />
          </video>
          <div className="hero-scrim" aria-hidden="true" />

          <div className="hero-content" data-hero-content>
            <div className="container">
              <div className="hero-grid">
                <div className="hero-copy">
                  <p className="eyebrow eyebrow--light" data-hero-fade>
                    {HERO_CONTENT.eyebrow}
                  </p>
                  <SplitLines
                    as="h1"
                    mode="hero"
                    className="hero-title"
                    lines={HERO_CONTENT.headlineLines}
                  />
                  <p className="hero-sub" data-hero-fade>
                    {HERO_CONTENT.sub}
                  </p>
                  <div className="cta-row" data-hero-fade>
                    <Link href="/katalog" className="btn btn-primary">
                      <span>{HERO_CONTENT.primaryCta}</span>
                      <ArrowRight size={15} className="btn-icon-right" aria-hidden="true" />
                    </Link>
                    <a href={SITE_CONFIG.bengkelUrl} className="btn btn-outline-light">
                      <span>{HERO_CONTENT.secondaryCta}</span>
                      <ArrowUpRight size={15} className="btn-icon-diag" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <a
                  href="#profil"
                  className="hero-scroll"
                  data-hero-fade
                  aria-label="Gulir ke profil galeri"
                >
                  <span>{HERO_CONTENT.scrollLabel}</span>
                  <span className="hero-scroll-line" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 2. PROFIL GALERI */}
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
                  lines={EDITORIAL_PROFILE.headlineLines}
                />
                <p className="spyker-prose" data-reveal-up>
                  {EDITORIAL_PROFILE.lead}
                </p>

                <div className="spyker-photo-left" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src="/media/editorial-detail-rear.jpg"
                      alt="Detail buritan dan velg tempa unit Eropa kurasi Bandung Oto Butik"
                    />
                  </div>
                </div>
              </div>

              <div className="spyker-col-right">
                <div className="spyker-photo-right" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src="/media/editorial-detail-portrait.jpg"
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
                      src="/media/editorial-detail-front.jpg"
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
                  className="spyker-title spyker-title--compact"
                  lines={EDITORIAL_PROFILE.galleryHeadlineLines}
                />
                <p className="spyker-prose spyker-prose--wide" data-reveal-up>
                  {EDITORIAL_PROFILE.galleryProse}
                </p>
                <div className="spyker-rev-wide" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src="/media/showroom-gallery.jpg"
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

        {/* 3. JEJAK & WARISAN */}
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
                  lines={EDITORIAL_HISTORY.headlineLines}
                />
              </div>
              <div data-reveal-up>
                <p className="body-p body-p--light body-p--lead">
                  {EDITORIAL_HISTORY.intro}
                </p>
              </div>
            </div>

            <div className="sejarah-spread" data-cutline-group>
              {EDITORIAL_HISTORY.galleryCards.map((card) => (
                <figure key={card.tahun} className="sejarah-card">
                  <div className="sejarah-media" data-cutline-media>
                    <div className="cutline-art" data-cutline-art>
                      <img src={card.src} alt={card.alt} />
                    </div>
                  </div>
                  <figcaption className="sejarah-meta">
                    <strong>{card.judul}</strong>
                    <span className="tabular">{card.tahun}</span>
                  </figcaption>
                </figure>
              ))}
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

        {/* 4. KOLEKSI GALERI PREVIEW */}
        <section className="section-light">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow eyebrow--dark" data-reveal-up>
                  {COLLECTION_PREVIEW.eyebrow}
                </p>
                <SplitLines
                  as="h2"
                  className="display-h2"
                  lines={COLLECTION_PREVIEW.headlineLines}
                />
              </div>
              <Link href="/katalog" className="btn btn-outline-dark" data-reveal-up>
                <span>{COLLECTION_PREVIEW.ctaLabel}</span>
                <ArrowRight size={15} className="btn-icon-right" aria-hidden="true" />
              </Link>
            </div>

            <div className="units-grid" data-stagger-group>
              {units.map((unit) => (
                <article key={unit.id} className="unit-card" data-stagger-item>
                  <UnitCardBody unit={unit} headingAs="h3" ctaTone="dark" />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. BENGKEL SPESIALIS BANNER */}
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
                  lines={WORKSHOP_FEATURE.headlineLines}
                />
                <p className="body-p body-p--light workshop-body" data-reveal-up>
                  {WORKSHOP_FEATURE.body}
                </p>

                <ul className="workshop-list" data-stagger-group>
                  {WORKSHOP_FEATURE.highlights.map((item) => (
                    <li key={item} data-stagger-item>
                      <Check size={16} color="#60a5fa" strokeWidth={2} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="cta-row" data-reveal-up>
                  <a href={SITE_CONFIG.bengkelUrl} className="btn btn-primary">
                    <span>{WORKSHOP_FEATURE.ctaLabel}</span>
                    <ArrowUpRight size={16} className="btn-icon-diag" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="workshop-img" data-cutline-group>
                <div className="workshop-media" data-cutline-media>
                  <div className="cutline-art" data-cutline-art>
                    <img
                      src="/media/unit-amg.jpg"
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
