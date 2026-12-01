"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, CustomEase);
}

export function MotionChoreography({ children }: { children: React.ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scopeRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    try {
      if (!gsap.parseEase("main")) {
        CustomEase.create("main", "0.65, 0.01, 0.05, 0.99");
      }
    } catch {
      // fallback to power3.out
    }
    const easeMain = gsap.parseEase("main") ? "main" : "power3.out";

    const ctx = gsap.context(() => {
      // 1. Hero Entrance (staggered split-line mask + copy + CTA)
      const heroLines = root.querySelectorAll('[data-split-line="hero"]');
      const heroStaggers = root.querySelectorAll("[data-hero-fade]");
      if (heroLines.length || heroStaggers.length) {
        const heroTl = gsap.timeline({ defaults: { ease: easeMain } });
        if (heroLines.length) {
          heroTl.from(heroLines, {
            yPercent: 112,
            duration: 0.95,
            stagger: 0.1,
            clearProps: "transform",
          });
        }
        if (heroStaggers.length) {
          heroTl.from(
            heroStaggers,
            {
              y: 22,
              opacity: 0,
              duration: 0.72,
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            heroLines.length ? "-=0.55" : 0
          );
        }
      }

      // 2. Hero Scroll-Zoom & Parallax (Spyker signature feel)
      const heroEl = root.querySelector("[data-hero-section]");
      const heroVideo = root.querySelector("[data-hero-video]");
      const heroContent = root.querySelector("[data-hero-content]");
      if (heroEl && heroVideo) {
        gsap.to(heroVideo, {
          scale: 1.16,
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
      if (heroEl && heroContent) {
        gsap.to(heroContent, {
          y: -56,
          opacity: 0.12,
          ease: "none",
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // 3. Split-Text Line Mask Reveals on Scroll
      root.querySelectorAll('[data-split-group="scroll"]').forEach((group) => {
        const lines = group.querySelectorAll('[data-split-line="scroll"]');
        if (!lines.length) return;
        gsap.from(lines, {
          yPercent: 115,
          duration: 0.88,
          stagger: 0.09,
          ease: easeMain,
          clearProps: "transform",
          scrollTrigger: {
            trigger: group,
            start: "top 86%",
            once: true,
          },
        });
      });

      // 4. Editorial Copy & Staggered Reveal Blocks
      root.querySelectorAll("[data-reveal-up]").forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.78,
          ease: easeMain,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      // 5. Two-Stage Cutline Image Reveal (Knockout style: matte plate rises -> photo sweeps left-to-right)
      root.querySelectorAll<HTMLElement>("[data-cutline-group]").forEach((group) => {
        const mediaFrames = group.querySelectorAll<HTMLElement>("[data-cutline-media]");
        const arts = group.querySelectorAll<HTMLElement>("[data-cutline-art]");
        if (!mediaFrames.length) return;

        gsap
          .timeline({
            scrollTrigger: {
              trigger: group,
              start: "top 88%",
              once: true,
            },
          })
          .from(
            mediaFrames,
            {
              y: 38,
              opacity: 0.2,
              duration: 0.56,
              stagger: 0.085,
              ease: "power3.out",
              clearProps: "transform,opacity",
            },
            0
          )
          .from(
            arts,
            {
              clipPath: "inset(0 100% 0 0)",
              duration: 0.54,
              stagger: 0.085,
              ease: "power2.inOut",
              clearProps: "clipPath",
            },
            0.15
          );
      });

      // 6. Staggered Groups (Pillars, Sejarah Timeline, Unit Cards, Workshop Highlights)
      root.querySelectorAll("[data-stagger-group]").forEach((group) => {
        const items = group.querySelectorAll("[data-stagger-item]");
        if (!items.length) return;
        gsap.from(items, {
          y: 34,
          opacity: 0,
          duration: 0.75,
          stagger: 0.09,
          ease: easeMain,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: group,
            start: "top 86%",
            once: true,
          },
        });
      });

      // 7. Hairline Horizontal Rule Draw
      root.querySelectorAll("[data-draw-line]").forEach((line) => {
        gsap.from(line, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.9,
          ease: easeMain,
          clearProps: "transform",
          scrollTrigger: {
            trigger: line,
            start: "top 90%",
            once: true,
          },
        });
      });

      // 8. Footer Curtain Reveal
      const footer = root.querySelector("[data-footer-reveal]");
      if (footer) {
        const cols = footer.querySelectorAll("[data-footer-col]");
        if (cols.length) {
          gsap.from(cols, {
            y: 32,
            opacity: 0,
            duration: 0.8,
            stagger: 0.08,
            ease: easeMain,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: footer,
              start: "top 90%",
              once: true,
            },
          });
        }
      }
    }, root);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, []);

  return <div ref={scopeRef}>{children}</div>;
}
