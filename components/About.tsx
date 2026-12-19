"use client";

import { useRef } from "react";
import { ABOUT_IMAGE } from "@/lib/works";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

const STATEMENT =
  "AR AJANS, Adana’da katalog, broşür, kartvizit ve her türlü basılı işi tasarlayıp basan; markalar için animasyon ve reklam videoları üreten bir reklam ajansı. Tasarımı da baskıyı da aynı ekip yürütür. Bu yüzden elinize ulaşan iş, ilk toplantıda konuştuğumuz fikrin ta kendisidir.";

const PRINCIPLES = [
  {
    t: "Önce tasarım",
    d: "Her işe kâğıda geçmeden önce düzen, tipografi ve renkle başlarız. İyi bir baskı, iyi bir tasarımı taşır.",
  },
  {
    t: "Tasarımdan baskıya tek adres",
    d: "Tasarım, prova, baskı ve teslim aynı çatı altında. Arada aracı yok; renkte ve ölçüde sürpriz yok.",
  },
  {
    t: "Basılıdan ekrana",
    d: "Kataloğunuzu animasyona, broşürünüzü reklam videosuna çeviririz. Aynı kimlik, her mecrada.",
  },
]

export default function About() {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about__statement .w",
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: { trigger: ".about__statement", start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
      gsap.fromTo(
        ".about__photo",
        { clipPath: "inset(18% 12% 18% 12%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "power2.out",
          scrollTrigger: { trigger: ".about__photo", start: "top 90%", end: "top 30%", scrub: true },
        },
      );
      gsap.fromTo(
        ".about__photo img",
        { yPercent: -10, scale: 1.15 },
        { yPercent: 10, scale: 1.05, ease: "none", scrollTrigger: { trigger: ".about__photo", start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.from(".about__item", {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: ".about__list", start: "top 80%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="about theme-light" id="hakkimizda" ref={root} aria-labelledby="about-label">
      <div className="wrap">
        <p className="label section-label" id="about-label">
          <span>(01)</span> Hakkımızda
        </p>
        <p className="about__statement">
          {STATEMENT.split(" ").map((w, i) => (
            <span className="w" key={i}>
              {w}{" "}
            </span>
          ))}
        </p>

        <div className="about__grid">
          <figure className="about__photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ABOUT_IMAGE} alt="Açık meşe masada AR AJANS baskısı katalog ve broşürler" loading="lazy" />
            <figcaption className="label">Katalog & broşür baskısı — AR AJANS</figcaption>
          </figure>

          <div className="about__side">
            <h3 className="about__sub">Nasıl çalışıyoruz</h3>
            <ol className="about__list">
              {PRINCIPLES.map((p, i) => (
                <li className="about__item" key={p.t}>
                  <span className="about__n">0{i + 1}</span>
                  <div>
                    <h4>{p.t}</h4>
                    <p>{p.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
