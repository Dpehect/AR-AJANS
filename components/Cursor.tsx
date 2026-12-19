"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Sadece fare kullanan cihazlarda, [data-cursor] taşıyan alanların üzerinde
 * küçük bir "İzle" etiketi gösterir. Normal imleç yerinde kalır.
 */
export default function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const node = el.current;
    if (!node) return;
    const xTo = gsap.quickTo(node, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(node, "y", { duration: 0.45, ease: "power3" });
    let active = false;

    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
      const next = t?.dataset.cursor ?? "";
      if (!!next !== active) {
        active = !!next;
        gsap.to(node, { scale: active ? 1 : 0, opacity: active ? 1 : 0, duration: 0.35, ease: "power3.out" });
      }
      if (next) setLabel(next);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="cursor" ref={el} aria-hidden="true">
      <span>{label}</span>
    </div>
  );
}
