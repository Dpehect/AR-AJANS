"use client";

import { useRef, useState } from "react";
import { CATEGORIES, WORKS, categoryLabel, type Category } from "@/lib/works";
import { Flip, ScrollTrigger, gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { useSite } from "./Providers";
import WorkMedia from "./WorkMedia";

type Filter = "tumu" | Category;

// Görünür sıraya göre kart genişliği: geniş+dar, dar+geniş, yarım+yarım
const PATTERN = ["wide", "narrow", "narrow", "wide", "half", "half"] as const;

export default function Portfolio() {
  const [filter, setFilter] = useState<Filter>("tumu");
  const root = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const { openWork } = useSite();

  const visible = WORKS.filter((w) => filter === "tumu" || w.category === filter);
  const visibleSlugs = visible.map((w) => w.slug);

  const counts = Object.fromEntries([
    ["tumu", WORKS.length],
    ...CATEGORIES.map((c) => [c.id, WORKS.filter((w) => w.category === c.id).length]),
  ]) as Record<Filter, number>;

  const choose = (f: Filter) => {
    if (f === filter || !grid.current) return;
    if (!prefersReducedMotion()) {
      flipState.current = Flip.getState(grid.current.querySelectorAll(".pcard"), { props: "opacity" });
    }
    setFilter(f);
  };

  // filtre değişince Flip
  useIsoLayoutEffect(() => {
    const state = flipState.current;
    if (!state || !grid.current) return;
    flipState.current = null;
    Flip.from(state, {
      duration: 0.75,
      ease: "power3.inOut",
      absolute: true,
      nested: true,
      prune: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.2, ease: "power2.out" }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.35, ease: "power2.in" }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [filter]);

  // ilk görünüm
  useIsoLayoutEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".port__head > *", {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".port__head", start: "top 80%" },
      });
      gsap.utils.toArray<HTMLElement>(".pcard").forEach((c) => {
        gsap.from(c, { y: 80, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 92%" } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="port" id="isler" ref={root} aria-labelledby="port-title">
      <div className="wrap">
        <div className="port__head">
          <p className="label section-label">
            <span>(02)</span> Portföy
          </p>
          <h2 id="port-title" className="h-display">
            Baskı &amp;
            <br />
            reklam filmleri
          </h2>
          <div className="port__filters" role="group" aria-label="Kategoriye göre filtrele">
            {([{ id: "tumu", label: "Tümü" }, ...CATEGORIES] as { id: Filter; label: string }[]).map((c) => (
              <button key={c.id} className={`chip${filter === c.id ? " is-active" : ""}`} aria-pressed={filter === c.id} onClick={() => choose(c.id)}>
                {c.label}
                <sup>{counts[c.id]}</sup>
              </button>
            ))}
          </div>
        </div>

        <div className="port__grid" ref={grid}>
          {WORKS.map((w) => {
            const vi = visibleSlugs.indexOf(w.slug);
            const show = vi !== -1;
            const size = show ? PATTERN[vi % PATTERN.length] : "half";
            return (
              <article
                key={w.slug}
                data-flip-id={w.slug}
                className={`pcard pcard--${size}${show ? "" : " is-hidden"}`}
                data-media-host
                aria-hidden={!show}
              >
                <button
                  className="pcard__frame"
                  data-cursor="İzle"
                  onClick={() => openWork(w.slug, visibleSlugs)}
                  tabIndex={show ? 0 : -1}
                  aria-label={`${w.title} — ${w.brand} filmini izle`}
                >
                  <WorkMedia work={w} />
                  <span className="pcard__tag label">{categoryLabel(w.category)}</span>
                  <span className="pcard__dur label">{w.duration}</span>
                </button>
                <div className="pcard__body">
                  <div className="pcard__top">
                    <h3>{w.title}</h3>
                    <span className="pcard__brand">
                      {w.brand} · {w.year}
                    </span>
                  </div>
                  <p>{w.description}</p>
                  <button className="link-btn" onClick={() => openWork(w.slug, visibleSlugs)} tabIndex={show ? 0 : -1}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="i-play">
                      <path d="M7 5l12 7-12 7z" />
                    </svg>
                    Videoyu İzle
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
