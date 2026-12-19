import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/instrument-sans/index.css";
import "@fontsource/cormorant-garamond/400.css";
import "lenis/dist/lenis.css";
import "./globals.scss";
import { SITE, mapsHref } from "@/lib/site";

const TITLE = "AR AJANS — Adana Reklam Ajansı | Katalog, Broşür, Kartvizit, Reklam Filmi";
const DESCRIPTION =
  "Adana’da katalog, broşür, kartvizit, afiş, roll-up, ambalaj ve etiket tasarımı ve baskısı; animasyon ve reklam videosu üreten reklam ajansı. Tasarımdan baskıya tek adres.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: "%s | AR AJANS" },
  description: DESCRIPTION,
  applicationName: SITE.name,
  keywords: [
    "Adana reklam ajansı",
    "Adana matbaa",
    "katalog baskı",
    "katalog tasarımı",
    "broşür baskı",
    "kartvizit baskı",
    "kurumsal kimlik tasarımı",
    "afiş baskı",
    "roll-up banner",
    "el ilanı baskı",
    "ambalaj ve kutu baskı",
    "etiket baskı",
    "restoran menüsü baskı",
    "davetiye baskı",
    "promosyon ürünleri",
    "animasyon",
    "reklam filmi",
    "tanıtım videosu",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "AR AJANS — Katalog, broşür, kartvizit ve reklam filmi",
    description: DESCRIPTION,
    url: "/",
    siteName: SITE.name,
    type: "website",
    locale: "tr_TR",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "AR AJANS — bakır folyo baskılı katalog" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AR AJANS — Adana Reklam Ajansı",
    description: DESCRIPTION,
    images: ["/og.jpg"],
  },
  robots: { index: true, follow: true },
  other: {
    "geo.region": "TR-01",
    "geo.placename": "Adana",
    "geo.position": `${SITE.geo.lat};${SITE.geo.lng}`,
    ICBM: `${SITE.geo.lat}, ${SITE.geo.lng}`,
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0c0b",
  colorScheme: "dark",
};

const SERVICES = [
  "Katalog tasarımı ve baskısı",
  "Broşür tasarımı ve baskısı",
  "Kartvizit ve kurumsal kimlik",
  "Afiş ve poster baskısı",
  "El ilanı baskısı",
  "Roll-up banner",
  "Ambalaj ve kutu tasarımı",
  "Etiket baskısı",
  "Restoran menüsü",
  "Davetiye baskısı",
  "Sticker ve çıkartma",
  "Magnet baskısı",
  "Fatura ve evrak baskısı",
  "Promosyon ürünleri",
  "Animasyon ve reklam filmi",
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${SITE.url}/#isletme`,
  name: SITE.name,
  description: DESCRIPTION,
  url: SITE.url,
  image: `${SITE.url}/og.jpg`,
  logo: `${SITE.url}/icon.svg`,
  telephone: [SITE.phone, ...SITE.phones].map((p) => p.replace(/\s/g, "")),
  address: { "@type": "PostalAddress", addressLocality: "Seyhan", addressRegion: "Adana", addressCountry: "TR" },
  geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
  hasMap: mapsHref,
  areaServed: [{ "@type": "City", name: "Adana" }, { "@type": "Country", name: "Türkiye" }],
  knowsAbout: SERVICES,
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Hizmetler",
    itemListElement: SERVICES.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        {children}
      </body>
    </html>
  );
}
