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
      <img className="ftr__logo" src="/logo.webp" alt="" width={650} height={458} />
      <span className="ftr__rule" />
      <span className="ftr__sub">AR AJANS REKLAM TASARIM HİZMETLERİ · Seyhan / Adana</span>
    </div>
  );
}
