"use client";

import { useRef, useState, type FormEvent } from "react";
import { SITE, mapsEmbed, mapsHref, telHref, waHref } from "@/lib/site";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

type Status = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  useIsoLayoutEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".contact__title .line > span", {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".contact__title", start: "top 80%" },
      });
      gsap.from([".contact__info > *", ".contact__form"], {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".contact__grid", start: "top 80%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Gönderilemedi");
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Gönderilemedi");
    }
  };

  return (
    <section className="contact" id="iletisim" ref={root} aria-labelledby="contact-title">
      <div className="wrap">
        <p className="label section-label">
          <span>(04)</span> İletişim
        </p>
        <h2 id="contact-title" className="contact__title">
          <span className="line">
            <span>Bir sonraki işiniz</span>
          </span>
          <span className="line">
            <span>
              burada <em>başlıyor.</em>
            </span>
          </span>
        </h2>

        <div className="contact__grid">
          <div className="contact__info">
            <a className="contact__mail" href={telHref(SITE.phone)}>
              {SITE.phone}
            </a>
            <dl>
              <div>
                <dt className="label">Telefon</dt>
                <dd className="contact__phones">
                  {SITE.phones.map((p) => (
                    <a key={p} href={telHref(p)}>
                      {p}
                    </a>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="label">WhatsApp</dt>
                <dd>
                  <a href={waHref(SITE.phone)} target="_blank" rel="noreferrer">
                    WhatsApp’tan yazın →
                  </a>
                </dd>
              </div>
              <div>
                <dt className="label">Adres</dt>
                <dd>
                  <a href={mapsHref} target="_blank" rel="noreferrer">
                    {SITE.address} — Haritada aç ↗
                  </a>
                  <span className="contact__geo">{SITE.geo.dms}</span>
                </dd>
              </div>
            </dl>
            <div className="contact__map">
              <iframe
                src={mapsEmbed}
                title="AR AJANS konumu — Adana"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>

          <form className="contact__form" onSubmit={onSubmit} noValidate={false}>
            {status === "sent" ? (
              <div className="contact__done" role="status">
                <p className="label">Mesajınız ulaştı</p>
                <p>Teşekkürler. İki iş günü içinde dönüş yapıyoruz.</p>
                <button type="button" className="link-btn" onClick={() => setStatus("idle")}>
                  Yeni mesaj yaz
                </button>
              </div>
            ) : (
              <>
                <div className="field-row">
                  <label className="field">
                    <span className="label">Adınız</span>
                    <input name="name" required autoComplete="name" />
                  </label>
                  <label className="field">
                    <span className="label">E-posta</span>
                    <input name="email" type="email" required autoComplete="email" />
                  </label>
                </div>
                <div className="field-row">
                  <label className="field">
                    <span className="label">Şirket / Marka</span>
                    <input name="company" autoComplete="organization" />
                  </label>
                  <label className="field">
                    <span className="label">Ne üzerinde çalışalım?</span>
                    <select name="topic" defaultValue="Katalog & Broşür">
                      <option>Katalog & Broşür</option>
                      <option>Kartvizit & Kurumsal Kimlik</option>
                      <option>Afiş, Roll-up & El İlanı</option>
                      <option>Ambalaj & Etiket</option>
                      <option>Promosyon Ürünleri</option>
                      <option>Animasyon & Reklam Filmi</option>
                      <option>Henüz emin değilim</option>
                    </select>
                  </label>
                </div>
                <label className="field">
                  <span className="label">Kısaca anlatın</span>
                  <textarea name="message" rows={4} required placeholder="Ne bastırmak ya da anlatmak istiyorsunuz? Adet, ölçü, takvim…" />
                </label>
                {/* bot tuzağı */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
                <div className="contact__submit">
                  <button className="btn btn--accent" type="submit" disabled={status === "sending"}>
                    {status === "sending" ? "Gönderiliyor…" : "Gönder"}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                  {status === "error" && (
                    <p className="contact__err" role="alert">
                      {error}. Dilerseniz doğrudan <a href={telHref(SITE.phone)}>{SITE.phone}</a> numarasından bize ulaşın.
                    </p>
                  )}
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
