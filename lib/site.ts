export const SITE = {
  name: "AR AJANS",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://www.arajansreklam.com.tr"),
  phone: process.env.NEXT_PUBLIC_PHONE ?? "+90 506 032 72 70",
  phones: ["+90 555 023 66 65", "0322 363 43 63"],
  address: process.env.NEXT_PUBLIC_ADDRESS ?? "Seyhan, Adana",
  geo: { lat: 36.989694, lng: 35.325361, dms: "36°59'22.9\"N 35°19'31.3\"E" },
};

export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${SITE.geo.lat},${SITE.geo.lng}`;
export const mapsEmbed = `https://maps.google.com/maps?q=${SITE.geo.lat},${SITE.geo.lng}&z=16&hl=tr&output=embed`;
export const waHref = (p: string) => `https://wa.me/${p.replace(/\D/g, "")}`;

export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;
