# AR AJANS

Adana’da katalog, broşür, kartvizit ve her türlü baskı ile animasyon ve reklam videosu üreten AR AJANS’ın sitesi. Next.js 15 (App Router), TypeScript, SCSS, GSAP (ScrollTrigger + Flip), Lenis.

## Başlangıç

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Node ≥ 20.9. `.env.example` → `.env.local` (hepsi opsiyonel).

## Vercel'e yayınlama

Proje Vercel'e hazır: `vercel.json` (Frankfurt bölgesi), güvenlik başlıkları, `robots.txt`, `sitemap.xml`.

**GitHub ile (önerilen)**

```bash
git init && git add . && git commit -m "AR AJANS sitesi"
git branch -M main
git remote add origin https://github.com/<kullanici>/ar-ajans.git
git push -u origin main
```

Sonra vercel.com → **Add New → Project** → repoyu seç → **Deploy**. Framework otomatik "Next.js" seçilir, ayar değiştirmeye gerek yok.

**CLI ile**

```bash
npm i -g vercel
vercel          # ilk seferde projeyi bağlar, önizleme yayını
vercel --prod   # canlı yayın
```

**Ortam değişkenleri** (Vercel → Project → Settings → Environment Variables):

| Değişken | Gerekli mi | Not |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Alan adı bağlayınca | Örn. `https://www.arajansreklam.com.tr`. Boşsa Vercel'in verdiği adres kullanılır |
| `RESEND_API_KEY` | Form e-postası için | Yoksa form mesajları sadece Vercel → Logs'a düşer |
| `CONTACT_TO`, `CONTACT_FROM` | Resend ile | `CONTACT_FROM` adresinin alan adı Resend'de doğrulanmış olmalı |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_PHONE`, `NEXT_PUBLIC_ADDRESS` | İsteğe bağlı | Sitede görünen iletişim bilgileri |

`NEXT_PUBLIC_*` değişkenleri build sırasında gömülür; değiştirdikten sonra **Redeploy** gerekir.

**Kendi videolarınız:** `public/media` içine koyarsanız Vercel CDN'inden sunulur (uzun süreli önbellek başlığı hazır). Tek dosya 100 MB'ı geçmemeli; büyük reel'ler için Vimeo/Mux/Cloudflare Stream gibi bir video servisi daha doğru olur, `lib/works.ts`'e o servisin mp4 adresini yazmanız yeterli.

## Bölümler

| Bölüm | Dosya | Not |
|---|---|---|
| Hero | `components/Hero.tsx` | Tam ekran, sessiz film makarası (3 film, 7 sn'de bir çapraz geçiş), "iz" altı çizgisi, ilerleme çubukları |
| Seçili işler | `components/Showcase.tsx` | Masaüstünde sabitlenip yatay kayan büyük kartlar, mobilde kaydırmalı şerit |
| Hakkımızda | `components/About.tsx` | Kelime kelime açılan manifesto, fotoğraf, çalışma tarzı |
| Portföy | `components/Portfolio.tsx` | Kategori filtresi (GSAP Flip ile yerleşim geçişi), hover'da sessiz önizleme |
| Hizmetler | `components/Services.tsx` | Satır listesi, imleci izleyen video önizleme |
| İletişim | `components/Contact.tsx` + `app/api/contact/route.ts` | Form; `RESEND_API_KEY` varsa e-posta, yoksa sunucu loguna yazar |
| Oynatıcı | `components/PlayerModal.tsx` | Sesli tam ekran izleme, ←/→ ile gezinme, Esc ile kapanma, `#izle-<slug>` paylaşım bağlantısı |

## İçerik

Tüm işler `lib/works.ts` içinde; videolar `public/media` altında. Yeni iş eklemek için:

1. Videoyu `public/media/film-adi.mp4`, kapak karesini `public/media/film-adi.jpg` olarak ekleyin (web için 1080p, H.264, ~4–8 Mbps, sessiz hero için ses kanalını silin).
2. `lib/works.ts` içinde ilgili işin `video` ve `poster` alanlarını `/media/...` yapın.
3. Videosu `/media/...` olan her iş **hero'da kendiliğinden sırayla döner** (WORKS'teki sırayla, her film sonuna kadar oynar, en fazla 14 sn). Hero'da başlıkla çakışmasın diye kısa/yazısız bir versiyon varsa `heroVideo`, açık tonlu bir videoysa `heroDim: 0.5` verin. Vitrindekiler `SHOWCASE` dizisinden seçilir.

İletişim bilgileri (telefon, konum koordinatları, e-posta): `lib/site.ts` veya `.env.local`. SEO metinleri ve yapılandırılmış veri (Schema.org, konum dahil): `app/layout.tsx`.

## Tasarım

- Renk: siyah `#0c0c0b`, kırık beyaz `#efece6`, kâğıt `#ebe8e2`, tek vurgu terracotta `#c4532d` (CTA, imza çizgisi, aktif durumlar).
- Yazı: başlıklar Archivo (değişken genişlik, dar kesim), gövde Instrument Sans. İkisi de `@fontsource` ile yerelde, Türkçe karakterli.
- Hareket: girişte kısa perde, scroll'da maskeli satır açılışları, hafif parallax; `prefers-reduced-motion` açıksa tümü kapanır. Sayfa boyunca hafif film greni.
