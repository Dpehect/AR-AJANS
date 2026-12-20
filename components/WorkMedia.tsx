"use client";

import { useEffect, useRef } from "react";
import type { Work } from "@/lib/works";

/**
 * Poster + hover'da sessiz önizleme. Dokunmatik cihazlarda kart ekranın
 * ortasına gelince kendiliğinden oynar, çıkınca durur.
 */
export default function WorkMedia({ work, className = "", eager = false }: { work: Work; className?: string; eager?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const v = vid.current;
    if (!el || !v) return;
    const host = el.closest<HTMLElement>("[data-media-host]") ?? el;
    const play = () => {
      if (v.preload !== "auto") v.preload = "auto";
      v.play().then(() => el.classList.add("is-playing")).catch(() => {});
    };
    const stop = () => {
      v.pause();
      el.classList.remove("is-playing");
    };

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (finePointer) {
      host.addEventListener("mouseenter", play);
      host.addEventListener("mouseleave", stop);
      return () => {
        host.removeEventListener("mouseenter", play);
        host.removeEventListener("mouseleave", stop);
      };
    }
    const io = new IntersectionObserver(
      ([e]) => (e?.isIntersecting ? play() : stop()),
      { rootMargin: "-35% 0px -35% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className={`wmedia ${work.vertical ? "wmedia--v " : ""}${className}`} ref={wrap}>
      {work.vertical && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={work.poster} alt="" loading="lazy" decoding="async" className="wmedia__bg" aria-hidden="true" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={work.poster} alt="" loading={eager ? "eager" : "lazy"} decoding="async" className="wmedia__poster" />
      <video ref={vid} className="wmedia__video" src={work.video} muted loop playsInline preload="none" aria-hidden="true" />
    </div>
  );
}
