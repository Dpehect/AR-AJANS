"use client";

import { useEffect, useState } from "react";
import { useSite } from "./Providers";

const LINKS = [
  { href: "#isler", label: "İşler" },
  { href: "#hakkimizda", label: "Hakkımızda" },
  { href: "#hizmetler", label: "Hizmetler" },
  { href: "#iletisim", label: "İletişim" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { lockScroll } = useSite();

  // Aşağı kayarken gizlen, yukarı kayarken geri gel
  useEffect(() => {
    let last = window.scrollY;
    const handler = () => {
      const y = window.scrollY;
      if (y > 200 && y > last + 2) setHidden(true);
      else if (y < last - 2 || y <= 200) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    lockScroll(open);
  }, [open, lockScroll]);

  return (
    <>
      <header className={`hdr${hidden && !open ? " is-hidden" : ""}${open ? " is-open" : ""}`}>
        <a href="#top" className="hdr__logo" aria-label="AR AJANS — başa dön" onClick={() => setOpen(false)}>
          <img src="/logo.webp" alt="AR AJANS" width={650} height={458} />
        </a>
        <nav className="hdr__nav" aria-label="Ana menü">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hdr__link">
              <span data-text={l.label}>{l.label}</span>
            </a>
          ))}
        </nav>
        <a href="#iletisim" className="hdr__cta">
          Proje başlat
        </a>
        <button
          className="hdr__burger"
          aria-expanded={open}
          aria-controls="mobil-menu"
          aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </header>

      <div id="mobil-menu" className={`mnav${open ? " is-open" : ""}`} aria-hidden={!open}>
        <nav aria-label="Mobil menü">
          {LINKS.map((l, i) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} style={{ transitionDelay: open ? `${0.1 + i * 0.06}s` : "0s" }}>
              <small>0{i + 1}</small>
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
