import { SITE, telHref } from "@/lib/site";
import FooterMark from "./FooterMark";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="ftr">
      <div className="wrap ftr__top">
        <p className="label">© {year} AR AJANS · Seyhan / Adana</p>
        <a href={telHref(SITE.phone)} className="ftr__tel">
          {SITE.phone}
        </a>
        <nav className="ftr__links" aria-label="Alt menü">
          <a href="#isler">İşler</a>
          <a href="#hakkimizda">Hakkımızda</a>
          <a href="#hizmetler">Hizmetler</a>
          <a href="#iletisim">İletişim</a>
        </nav>
        <a href="#top" className="label ftr__up">
          Başa dön ↑
        </a>
      </div>
      <FooterMark />
    </footer>
  );
}
