export const SITE = {
  name: "AR AJANS",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://www.arajansreklam.com.tr"),
  tagline: "AR AJANS REKLAM TASARIM HİZMETLERİ",
  phone: "0552 065 89 75",
  address: "Seyhan / Adana",
};

export const waHref = (p: string) => `https://wa.me/90${p.replace(/\D/g, "").replace(/^0/, "")}`;

export const telHref = (p: string) => `tel:+90${p.replace(/\D/g, "").replace(/^0/, "")}`;
