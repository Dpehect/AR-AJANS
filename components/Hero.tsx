"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_REEL, categoryLabel, workBySlug, type Work } from "@/lib/works";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { useSite } from "./Providers";

const MAX_SEGMENT = 14; // bir film en fazla kaç saniye görünsün
const FALLBACK_SEGMENT = 7; // süre henüz bilinmiyorsa
const BRAND = "AR AJANS";
const INTRO_SUB = ["Katalog", "Broşür", "Kartvizit", "Animasyon", "Reklam Filmi"];

export default function Hero() {
  const reel = HERO_REEL.map(workBySlug).filter(Boolean) as Work[];
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const inView = useRef(true);
  const { openWork } = useSite();

  // Giriş animasyonu
  useIsoLayoutEffect(() => {
    if (!root.current) return;
    const reduce = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set(".intro", { display: "none" });
        return;
      }
      const counter = { v: 0 };
      const num = root.current!.querySelector<HTMLElement>(".intro__num");
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl
        // sayaç ve ince ilerleme çizgisi
        .to(
          counter,
          {
            v: 100,
            duration: 2.1,
            ease: "power2.inOut",
            onUpdate: () => {
              if (num) num.textContent = String(Math.round(counter.v)).padStart(3, "0");
            },
          },
          0,
        )
        .fromTo(".intro__progress i", { scaleX: 0 }, { scaleX: 1, duration: 2.1, ease: "power2.inOut" }, 0)
        .from(".intro__meta", { opacity: 0, y: 10, duration: 0.8 }, 0.1)
        // açık katalog: sayfa çizgileri çizilir
        .fromTo(".intro__book .pg", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power3.inOut", stagger: 0.12 }, 0.05)
        .fromTo(".intro__book .spine", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: "power3.inOut" }, 0.35)
        // logotip: maskeden yükselir, harf aralığı toplanır
        .from(".intro__word span", { yPercent: 105, duration: 1.2, stagger: 0.045, ease: "expo.out" }, 0.55)
        .fromTo(".intro__word", { letterSpacing: "0.32em" }, { letterSpacing: "0.04em", duration: 1.8, ease: "expo.inOut" }, 0.5)
        .from(".intro__sub span", { opacity: 0, y: 8, duration: 0.8, stagger: 0.07, ease: "power2.out" }, 1.15)
        // kapanış: içerik söner, kapaklar iki yana açılır
        .to([".intro__center", ".intro__meta"], { opacity: 0, y: -14, duration: 0.55, ease: "power2.in" }, 2.25)
        .to(".intro__half--l", { xPercent: -100, duration: 1.25, ease: "expo.inOut" }, 2.55)
        .to(".intro__half--r", { xPercent: 100, duration: 1.25, ease: "expo.inOut" }, 2.55)
        .fromTo(".hero__media", { scale: 1.2 }, { scale: 1, duration: 2.4 }, 2.55)
        .from(".hero__title .line > span", { yPercent: 110, duration: 1.3, stagger: 0.09 }, "-=1.5")
        .fromTo(".hero__sig path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }, "-=0.7")
        .from([".hero__kicker", ".hero__actions", ".hero__bar"], { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, "-=1.1")
        .set(".intro", { display: "none" });
    }, root);
    return () => ctx.revert();
  }, []);

  // Kaydırınca hero geri çekilsin
  useIsoLayoutEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".hero__frame", { yPercent: 18, ease: "none", scrollTrigger: st });
      gsap.to(".hero__content", { y: -120, opacity: 0, ease: "none", scrollTrigger: { ...st, end: "70% top" } });
    }, root);
    return () => ctx.revert();
  }, []);

  // Görünür değilken videoları durdur
  useEffect(() => {
    if (!root.current) return;
    const io = new IntersectionObserver(([e]) => {
      inView.current = !!e?.isIntersecting;
      const v = videos.current[active];
      if (!v) return;
      if (inView.current) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(root.current);
    return () => io.disconnect();
  }, [active]);

  // Aktif filmi oynat, ilerleme çubuğunu sür, süre dolunca sıradakine geç
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === active) {
        v.currentTime = 0;
        if (inView.current) v.play().catch(() => {});
      } else {
        // geçiş bitene kadar eski kare dursun
        setTimeout(() => v.pause(), 1300);
      }
    });
    // sıradakini ısıt
    const nextV = videos.current[(active + 1) % reel.length];
    if (nextV && nextV.preload !== "auto") nextV.preload = "auto";

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const v = videos.current[active];
      const playing = v && !v.paused && v.readyState > 2;
      if (playing && inView.current) elapsed += dt;
      // her film baştan sona oynasın (sona 0.35 sn kala geçiş başlar)
      const dur = v && Number.isFinite(v.duration) && v.duration > 0 ? v.duration - 0.35 : FALLBACK_SEGMENT;
      const seg = Math.min(dur, MAX_SEGMENT);
      bars.current.forEach((b, i) => {
        if (!b) return;
        const p = i < active ? 1 : i === active ? Math.min(elapsed / seg, 1) : 0;
        b.style.transform = `scaleX(${p})`;
      });
      if (reel.length > 1 && elapsed >= seg) {
        setActive((a) => (a + 1) % reel.length);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, reel.length]);

  const current = reel[active];

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero__frame">
        <div className="hero__media">
          {reel.map((w, i) => (
            <video
              key={w.slug}
              ref={(el) => {
                videos.current[i] = el;
              }}
              className={`hero__video${i === active ? " is-active" : ""}`}
              src={w.heroVideo ?? w.video}
              poster={w.heroPoster ?? w.poster}
              muted
              loop
              playsInline
              autoPlay={i === 0}
              preload={i === 0 ? "auto" : "metadata"}
              style={w.heroDim ? { filter: `brightness(${w.heroDim})` } : undefined}
              aria-hidden="true"
            />
          ))}
        </div>
        <div className="hero__scrim" />
      </div>

      <div className="intro" aria-hidden="true">
        <span className="intro__half intro__half--l" />
        <span className="intro__half intro__half--r" />

        <div className="intro__center">
          <svg className="intro__book" viewBox="0 0 220 150">
            <path className="pg" pathLength={1} d="M110 6 L14 10 L10 140 L110 144" />
            <path className="pg" pathLength={1} d="M110 6 L206 10 L210 140 L110 144" />
            <path className="spine" pathLength={1} d="M110 6 L110 38" />
            <path className="spine" pathLength={1} d="M110 144 L110 112" />
          </svg>
          <div className="intro__brand">
            <div className="intro__word">
              {BRAND.split("").map((ch, i) => (
                <span key={i}>{ch === " " ? "\u00a0" : ch}</span>
              ))}
            </div>
            <p className="intro__sub">
              {INTRO_SUB.map((w, i) => (
                <span key={w}>
                  {i > 0 && <em>·</em>}
                  {w}
                </span>
              ))}
            </p>
          </div>
        </div>

        <div className="intro__meta label">
          <span>Adana — Reklam Ajansı</span>
          <span className="intro__progress">
            <i />
          </span>
          <span className="intro__num">000</span>
        </div>
      </div>

      <div className="hero__content">
        <p className="label hero__kicker">AR AJANS — Katalog, broşür, kartvizit & reklam filmi · Adana</p>
        <h1 className="hero__title">
          <span className="line">
            <span>Her işte</span>
          </span>
          <span className="line">
            <span>
              bir{" "}
              <span className="hero__word">
                iz.
                <svg className="hero__sig" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
                  <path pathLength={1} d="M4 30 C 40 10, 70 36, 104 22 S 160 6, 186 24 S 246 34, 296 12" />
                </svg>
              </span>
            </span>
          </span>
        </h1>
        <div className="hero__actions">
          <a href="#isler" className="btn btn--accent">
            İşlerimizi İzle
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </a>
          {current && (
            <button className="btn btn--ghost" onClick={() => openWork(current.slug)}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="i-play">
                <path d="M7 5l12 7-12 7z" />
              </svg>
              Bu filmi izle
            </button>
          )}
        </div>
      </div>

      <div className="hero__bar">
        <div className="hero__now" aria-live="polite">
          <span className="label">Şu an oynuyor</span>
          {current && (
            <p key={current.slug}>
              <strong>{current.title}</strong> — {current.brand}
              <span className="hero__cat"> · {categoryLabel(current.category)}</span>
            </p>
          )}
        </div>
        <div className={`hero__progress${reel.length > 6 ? " is-many" : ""}`} role="tablist" aria-label="Hero filmleri">
          {reel.map((w, i) => (
            <button
              key={w.slug}
              role="tab"
              aria-selected={i === active}
              aria-label={`${w.title} filmine geç`}
              onClick={() => setActive(i)}
            >
              <em>{String(i + 1).padStart(2, "0")}</em>
              <i>
                <span
                  ref={(el) => {
                    bars.current[i] = el;
                  }}
                />
              </i>
            </button>
          ))}
        </div>
        <a href="#secili-isler" className="hero__scroll label" aria-label="Aşağı kaydır">
          Kaydır <span />
        </a>
      </div>
    </section>
  );
}
