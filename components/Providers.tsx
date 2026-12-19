"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import PlayerModal from "./PlayerModal";
import Cursor from "./Cursor";

interface Ctx {
  openWork: (slug: string, list?: string[]) => void;
  scrollTo: (target: string | number) => void;
  lockScroll: (lock: boolean) => void;
}

const SiteContext = createContext<Ctx | null>(null);

export const useSite = () => {
  const c = useContext(SiteContext);
  if (!c) throw new Error("useSite must be used inside <Providers>");
  return c;
};

export default function Providers({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [player, setPlayer] = useState<{ slug: string; list?: string[] } | null>(null);

  // Lenis + ScrollTrigger
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback((target: string | number) => {
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
    else document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const lockScroll = useCallback((lock: boolean) => {
    const lenis = lenisRef.current;
    if (lock) lenis?.stop();
    else lenis?.start();
    document.documentElement.classList.toggle("is-locked", lock);
  }, []);

  // Sayfa içi bağlantılar yumuşak kaysın
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute("href");
      if (!hash || hash === "#") return;
      const el = document.querySelector(hash);
      if (!el) return;
      e.preventDefault();
      scrollTo(hash);
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [scrollTo]);

  // #izle-<slug> ile paylaşılabilir video bağlantısı
  useEffect(() => {
    const m = location.hash.match(/^#izle-(.+)$/);
    if (m?.[1]) setPlayer({ slug: decodeURIComponent(m[1]) });
  }, []);

  const openWork = useCallback((slug: string, list?: string[]) => setPlayer({ slug, list }), []);

  return (
    <SiteContext.Provider value={{ openWork, scrollTo, lockScroll }}>
      {children}
      <PlayerModal state={player} onClose={() => setPlayer(null)} onChange={(slug) => setPlayer((p) => (p ? { ...p, slug } : p))} />
      <Cursor />
    </SiteContext.Provider>
  );
}
