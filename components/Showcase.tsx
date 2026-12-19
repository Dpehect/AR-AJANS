"use client";

import { useRef } from "react";
import { SHOWCASE, categoryLabel, workBySlug, type Work } from "@/lib/works";
import { ScrollTrigger, gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { useSite } from "./Providers";
import WorkMedia from "./WorkMedia";

export default function Showcase() {
  const works = SHOWCASE.map(workBySlug).filter(Boolean) as Work[];
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const { openWork } = useSite();

  useIsoLayoutEffect(() => {
    if (!root.current || !track.current || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const t = track.current!;
      const distance = () => t.scrollWidth - window.innerWidth;
      const tween = gsap.to(t, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (counter.current) {
              const i = Math.min(works.length, Math.floor(self.progress * works.length) + 1);
              counter.current.textContent = String(i).padStart(2, "0");
            }
          },
        },
      });
      // her kartın içindeki görüntü hafif ters yönde kaysın
      gsap.utils.toArray<HTMLElement>(".scard .wmedia").forEach((m) => {
        gsap.fromTo(
          m,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: m, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          },
        );
      });
    });
    mm.add("all", () => {
      gsap.from(".scard", {
        y: 60,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
    });
    return () => {
      mm.revert();
      ScrollTrigger.refresh();
    };
  }, [works.length]);

  return (
    <section className="show" id="secili-isler" ref={root} aria-labelledby="show-title">
      <div className="show__head">
        <p className="label">
          Seçili işler <span className="show__count"><span ref={counter}>01</span> / {String(works.length).padStart(2, "0")}</span>
        </p>
        <h2 id="show-title" className="h-display show__title">
          Son dönemden
          <br />
          dört iş.
        </h2>
      </div>

      <div className="show__track" ref={track}>
        {works.map((w, i) => (
          <article key={w.slug} className="scard" data-media-host data-cursor="İzle">
            <button className="scard__hit" onClick={() => openWork(w.slug, SHOWCASE)} aria-label={`${w.title} — ${w.brand} filmini izle`} />
            <div className="scard__frame">
              <WorkMedia work={w} eager={i < 2} />
              <span className="scard__num">{String(i + 1).padStart(2, "0")}</span>
              <span className="scard__dur label">{w.duration}</span>
            </div>
            <div className="scard__meta">
              <h3>{w.title}</h3>
              <p>
                {w.brand} <span>·</span> {categoryLabel(w.category)} <span>·</span> {w.year}
              </p>
            </div>
          </article>
        ))}
        <a href="#isler" className="show__end">
          <span className="label">Portföy</span>
          <strong>Tüm işler</strong>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>
    </section>
  );
}
