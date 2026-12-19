"use client";

import { useEffect, useRef } from "react";

/** Sayfa sonundaki "AR Ajans" logotipi — görünür olunca yavaşça yerine oturur */
export default function FooterMark() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="ftr__mark" ref={ref} aria-hidden="true">
      <span className="ftr__rule" />
      <span className="ftr__word">AR Ajans</span>
      <span className="ftr__rule" />
      <span className="ftr__sub">Baskı · Animasyon · Reklam — Adana</span>
    </div>
  );
}
