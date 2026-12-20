"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_REEL, categoryLabel, workBySlug, type Work } from "@/lib/works";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { useSite } from "./Providers";

const MAX_SEGMENT = 14; // bir film en fazla kaç saniye görünsün
const FALLBACK_SEGMENT = 7; // süre henüz bilinmiyorsa
const INTRO_SUB = ["AR", "AJANS", "REKLAM", "TASARIM", "HİZMETLERİ"];

export default function Hero() {
  const reel = HERO_REEL.map(workBySlug).filter(Boolean) as Work[];
  const [active, setActive] = useState(0);
  // Sadece oynayan ve sıradaki film yüklenir; diğerleri istek bile atmaz.
  const [armed, setArmed] = useState<number[]>([0]);
  const root = useRef<HTMLElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const inView = useRef(true);
  const { openWork } = useSite();

  // Giriş: perde (preloader) tamamen CSS ile çalışır, JS'i beklemez.
  // JS yüklendiğinde sadece hero içeriğinin girişini perdeyle senkronlar.
  useIsoLayoutEffect(() => {
    if (!root.current) return;
    const reduce = prefersReducedMotion();
    const curtain = root.current.querySelector<HTMLElement>(".intro__half--l");
    const anim = curtain?.getAnimations?.()[0];
    const elapsed = anim && typeof anim.currentTime === "number" ? anim.currentTime / 1000 : 99;
    const OPEN_AT = 2.55; // perdenin açılmaya başladığı an (CSS ile aynı)
    if (reduce || elapsed > OPEN_AT + 1.2) {
      // perde zaten açıldıysa içeriği gizleyip yeniden göstermeyelim
      root.current.querySelector<HTMLElement>(".intro")?.classList.add("is-done");
      return;
    }
    const delay = Math.max(0, OPEN_AT - elapsed);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay, defaults: { ease: "expo.out" } });
      tl.fromTo(".hero__media", { scale: 1.2 }, { scale: 1, duration: 2.4 }, 0)
        .from(".hero__title .line > span", { yPercent: 110, duration: 1.3, stagger: 0.09 }, 0.4)
        .fromTo(".hero__sig path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }, 1.0)
        .from([".hero__kicker", ".hero__actions", ".hero__bar"], { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.6);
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
    // sıradakini ısıt (ilk açılışta perde kalktıktan sonra)
    const next = (active + 1) % reel.length;
    const warm = setTimeout(() => setArmed((a) => (a.includes(next) && a.includes(active) ? a : [...new Set([...a, active, next])])), active === 0 ? 4000 : 0);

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
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(warm);
    };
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
              src={armed.includes(i) || i === active ? (w.heroVideo ?? w.video) : undefined}
              poster={armed.includes(i) || i === active ? (w.heroPoster ?? w.poster) : undefined}
              muted
              loop
              playsInline
              autoPlay={i === 0}
              preload={i === active ? "auto" : "metadata"}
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
            <img className="intro__logo" src="/logo.webp" alt="" width={858} height={602} />
            <p className="intro__sub">
              {INTRO_SUB.map((w, i) => (
                <span key={i}>{w}</span>
              ))}
            </p>
          </div>
        </div>

        <div className="intro__meta label">
          <span>Seyhan / Adana</span>
          <span className="intro__progress">
            <i />
          </span>
          <span className="intro__num" />
        </div>
      </div>

      <div className="hero__content">
        <p className="label hero__kicker">AR AJANS REKLAM TASARIM HİZMETLERİ · Seyhan / Adana</p>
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
