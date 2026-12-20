"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_REEL, categoryLabel, workBySlug, type Work } from "@/lib/works";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { useSite } from "./Providers";

const MAX_SEGMENT = 14; // bir film en fazla kaç saniye görünsün
const FALLBACK_SEGMENT = 7; // süre henüz bilinmiyorsa
const SERVICES = ["Katalog", "Broşür", "Kartvizit", "Etiket", "Ambalaj", "Afiş", "Animasyon", "Reklam Filmi"];
const BRAND = "AR AJANS";
const SWATCHES = ["#00a3e0", "#e6007e", "#ffd400", "#1a1a18", "#7fd1ef", "#f27fbe", "#ffe97f", "#8c8c8b", "#c4532d"];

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
      const q = gsap.utils.selector(root.current!);
      const num = root.current!.querySelector<HTMLElement>(".intro__num");
      const track = root.current!.querySelector<HTMLElement>(".intro__ticker-track");
      const swatches = q(".intro__sw");
      let lastWord = -1;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl
        // kesim işaretleri ve register hedefleri
        .from(".intro__crop", { scale: 0, duration: 0.7, stagger: 0.05, ease: "power3.out" }, 0)
        .from(".intro__reg", { rotate: -180, scale: 0, opacity: 0, duration: 0.9, ease: "power3.out" }, 0.05)
        // CMYK kalıpları kaymış hâlde basılır
        .from(".intro__plate span", { yPercent: 70, opacity: 0, duration: 0.7, stagger: { each: 0.025, from: "start" } }, 0.15)
        .from(".intro__ticker, .intro__meta", { opacity: 0, y: 12, duration: 0.6 }, 0.3)
        // sayaç + renk skalası + hizmet adları
        .to(
          counter,
          {
            v: 100,
            duration: 1.9,
            ease: "power1.inOut",
            onUpdate: () => {
              const v = counter.v;
              if (num) num.textContent = String(Math.round(v)).padStart(3, "0");
              swatches.forEach((el, i) => el.classList.toggle("is-on", v >= ((i + 1) / swatches.length) * 100 - 4));
              const w = Math.min(SERVICES.length - 1, Math.floor((v / 100) * SERVICES.length));
              if (w !== lastWord && track) {
                lastWord = w;
                track.style.transform = `translateY(${-w * 1.25}em)`;
              }
            },
          },
          0.25,
        )
        // kalıplar register'a oturur, siyah kalıp basılır
        .to(".intro__plate--c", { x: 0, y: 0, duration: 0.9, ease: "expo.inOut" }, 1.25)
        .to(".intro__plate--m", { x: 0, y: 0, duration: 0.9, ease: "expo.inOut" }, 1.3)
        .to(".intro__plate--y", { x: 0, y: 0, duration: 0.9, ease: "expo.inOut" }, 1.35)
        .to(".intro__plate--k", { opacity: 1, duration: 0.35, ease: "power2.out" }, 2.05)
        .to(".intro__reg", { rotate: 90, duration: 0.8, ease: "expo.inOut" }, 1.3)
        .fromTo(".intro__rule", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "expo.inOut" }, 2.1)
        // kâğıt makineden çıkar
        .to([".intro__stage", ".intro__meta", ".intro__crop", ".intro__reg"], { y: -40, opacity: 0, duration: 0.5, ease: "power3.in" }, 2.55)
        .to(".intro", { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 2.75)
        .fromTo(".hero__media", { scale: 1.25 }, { scale: 1, duration: 2.2 }, "<")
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
        <span className="intro__crop intro__crop--tl" />
        <span className="intro__crop intro__crop--tr" />
        <span className="intro__crop intro__crop--bl" />
        <span className="intro__crop intro__crop--br" />
        <svg className="intro__reg intro__reg--l" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="11" />
          <circle cx="20" cy="20" r="5" />
          <path d="M20 2v36M2 20h36" />
        </svg>
        <svg className="intro__reg intro__reg--r" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="11" />
          <circle cx="20" cy="20" r="5" />
          <path d="M20 2v36M2 20h36" />
        </svg>

        <div className="intro__stage">
          <div className="intro__plates">
            {(["c", "m", "y", "k"] as const).map((p) => (
              <div key={p} className={`intro__plate intro__plate--${p}`}>
                {BRAND.split("").map((ch, i) => (
                  <span key={i} className={ch === " " ? "is-space" : undefined}>
                    {ch === " " ? "\u00a0" : ch}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <span className="intro__rule" />
          <div className="intro__ticker">
            <span className="intro__ticker-lbl">Şimdi baskıda —</span>
            <span className="intro__ticker-win">
              <span className="intro__ticker-track">
                {SERVICES.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </span>
            </span>
          </div>
        </div>

        <div className="intro__meta label">
          <span>Adana · Baskı &amp; Animasyon</span>
          <span className="intro__bar">
            {SWATCHES.map((c) => (
              <i key={c} className="intro__sw" style={{ background: c }} />
            ))}
          </span>
          <span>
            <span className="intro__num">000</span>%
          </span>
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
