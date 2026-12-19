import { NextResponse } from "next/server";

const clean = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }

  // bot tuzağı doluysa sessizce kabul et
  if (clean(body.website)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const company = clean(body.company, 200);
  const topic = clean(body.topic, 80);
  const message = clean(body.message, 4000);

  if (!name || !message) return NextResponse.json({ error: "Ad ve mesaj gerekli" }, { status: 422 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "E-posta adresi geçersiz" }, { status: 422 });

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) {
    console.log("[iletişim formu]", { name, email, company, topic, message });
    return NextResponse.json({ ok: true });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? "AR AJANS <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject: `Yeni proje: ${topic || "Genel"} — ${name}${company ? ` (${company})` : ""}`,
      html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;${company ? ` — ${esc(company)}` : ""}</p><p><b>Konu:</b> ${esc(topic)}</p><p>${esc(message).replace(/\n/g, "<br>")}</p>`,
    }),
  });

  if (!res.ok) {
    console.error("[iletişim formu] Resend hatası", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ error: "Mesaj şu an gönderilemedi" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
