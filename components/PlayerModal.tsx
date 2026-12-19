"use client";

import { useEffect, useRef, useState } from "react";
import { WORKS, categoryLabel, workBySlug } from "@/lib/works";
import { gsap, useIsoLayoutEffect } from "@/lib/gsap";
import { useSite } from "./Providers";

interface Props {
  state: { slug: string; list?: string[] } | null;
  onClose: () => void;
  onChange: (slug: string) => void;
}

export default function PlayerModal({ state, onClose, onChange }: Props) {
  const { lockScroll } = useSite();
  const root = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<Element | null>(null);
  const [visible, setVisible] = useState(false);

  const work = state ? workBySlug(state.slug) : undefined;
  const list = state?.list ?? WORKS.map((w) => w.slug);
  const idx = work ? list.indexOf(work.slug) : -1;
  const prev = idx >= 0 ? list[(idx - 1 + list.length) % list.length] : undefined;
  const next = idx >= 0 ? list[(idx + 1) % list.length] : undefined;

  // aç
  useEffect(() => {
    if (state && !visible) {
      lastFocus.current = document.activeElement;
      setVisible(true);
      lockScroll(true);
    }
  }, [state, visible, lockScroll]);

  useIsoLayoutEffect(() => {
    if (!visible || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".pm__backdrop", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" });
      gsap.fromTo(
        ".pm__stage",
        { clipPath: "inset(12% 8% 12% 8%)", opacity: 0 },
        { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.9, ease: "expo.out" },
      );
      gsap.fromTo(".pm__meta > *", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, delay: 0.25, ease: "power3.out" });
    }, root);
    closeBtn.current?.focus({ preventScroll: true });
    return () => ctx.revert();
  }, [visible]);

  // hash
  useEffect(() => {
    if (!work) return;
    history.replaceState(null, "", `#izle-${work.slug}`);
  }, [work]);

  const close = () => {
    if (!root.current) return;
    videoRef.current?.pause();
    gsap.to(root.current, {
      opacity: 0,
      duration: 0.35,
      ease: "power2.in",
      onComplete: () => {
        gsap.set(root.current, { clearProps: "opacity" });
        setVisible(false);
        lockScroll(false);
        history.replaceState(null, "", location.pathname + location.search);
        onClose();
        (lastFocus.current as HTMLElement | null)?.focus?.({ preventScroll: true });
      },
    });
  };

  // klavye
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight" && next) onChange(next);
      if (e.key === "ArrowLeft" && prev) onChange(prev);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, next, prev]);

  // iş değişince videoyu yumuşak değiştir
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !work) return;
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(() => {});
    });
  }, [work]);

  if (!visible || !work) return null;

  return (
    <div className="pm" ref={root} role="dialog" aria-modal="true" aria-label={`${work.title} — ${work.brand}`}>
      <div className="pm__backdrop" onClick={close} />
      <div className="pm__inner">
        <header className="pm__bar">
          <span className="label">
            {String(WORKS.findIndex((w) => w.slug === work.slug) + 1).padStart(2, "0")} / {String(WORKS.length).padStart(2, "0")}
          </span>
          <button ref={closeBtn} className="pm__close" onClick={close} aria-label="Kapat">
            <span>Kapat</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </header>

        <div className="pm__stage">
          <video
            key={work.slug}
            ref={videoRef}
            className="pm__video"
            src={work.video}
            poster={work.poster}
            controls
            playsInline
            autoPlay
            loop
          />
        </div>

        <footer className="pm__meta">
          <div>
            <p className="label">
              {work.brand} · {categoryLabel(work.category)} · {work.year}
            </p>
            <h2 className="pm__title">{work.title}</h2>
          </div>
          <p className="pm__desc">{work.description}</p>
          <nav className="pm__nav" aria-label="Diğer işler">
            {prev && (
              <button onClick={() => onChange(prev)} aria-label="Önceki iş">
                ← Önceki
              </button>
            )}
            {next && (
              <button onClick={() => onChange(next)} aria-label="Sonraki iş">
                Sonraki →
              </button>
            )}
          </nav>
        </footer>
      </div>
    </div>
  );
}
