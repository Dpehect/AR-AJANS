"use client";

import { useEffect, useRef, useState } from "react";
import { workBySlug } from "@/lib/works";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

const SERVICES = [
  {
    t: "Katalog & Broşür",
    d: "Ürün kataloglarından sezon broşürlerine; sayfa düzeni, ürün fotoğrafı ve baskı tek elden.",
    work: "katalog",
  },
  {
    t: "Kartvizit & Kurumsal Kimlik",
    d: "Logo, kartvizit, antetli kâğıt, zarf ve dosya. Markanızın her parçası aynı dili konuşsun.",
    work: "kurumsal-kimlik",
  },
  {
    t: "Afiş, Roll-up & El İlanı",
    d: "Etkinlik, fuar ve kampanyalar için uzaktan okunan, dikkat çeken baskılar.",
    work: "roll-up",
  },
  {
    t: "Ambalaj, Etiket & Promosyon",
    d: "Kutudan etikete, kalemden bez çantaya; ürününüzü ve markanızı taşıyan her yüzey.",
    work: "ambalaj-kutu",
  },
  {
    t: "Animasyon & Reklam Filmi",
    d: "Ürünlerinizi ve işlerinizi anlatan kısa tanıtım filmleri, 3D animasyonlar ve sosyal medya videoları. Animasyon videosu 400 TL.",
    work: "animasyon-400tl",
  },
]

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  // imleci izleyen küçük önizleme (sadece fare)
  useEffect(() => {
    const p = preview.current;
    const list = root.current?.querySelector<HTMLElement>(".svc__list");
    if (!p || !list || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const xTo = gsap.quickTo(p, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(p, "y", { duration: 0.6, ease: "power3" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    list.addEventListener("pointermove", move);
    return () => list.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    const p = preview.current;
    if (!p) return;
    gsap.to(p, { scale: hover === null ? 0 : 1, opacity: hover === null ? 0 : 1, duration: 0.45, ease: "power3.out" });
    p.querySelectorAll("video").forEach((v, i) => {
      if (i === hover) v.play().catch(() => {});
      else v.pause();
    });
  }, [hover]);

  useIsoLayoutEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".svc__row", {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: ".svc__list", start: "top 80%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="svc theme-light" id="hizmetler" ref={root} aria-labelledby="svc-title">
      <div className="wrap">
        <div className="svc__head">
          <p className="label section-label">
            <span>(03)</span> Hizmetler
          </p>
          <h2 id="svc-title" className="h-display">
            Ne yapıyoruz
          </h2>
          <p className="svc__intro">Tasarımdan baskıya, fikirden ekrana kadar aynı ekip.</p>
        </div>

        <ul className="svc__list" onMouseLeave={() => setHover(null)}>
          {SERVICES.map((s, i) => (
            <li className="svc__row" key={s.t} onMouseEnter={() => setHover(i)}>
              <span className="svc__n">0{i + 1}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="svc__arrow">
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
            </li>
          ))}
        </ul>
      </div>

      <div className="svc__preview" ref={preview} aria-hidden="true">
        {SERVICES.map((s, i) => {
          const w = workBySlug(s.work);
          if (!w) return null;
          return <video key={s.t} className={i === hover ? "is-active" : ""} src={w.video} poster={i === hover ? w.poster : undefined} muted loop playsInline preload="none" />;
        })}
      </div>
    </section>
  );
}
