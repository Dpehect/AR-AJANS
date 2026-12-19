import { SITE, telHref } from "@/lib/site";
import FooterMark from "./FooterMark";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="ftr">
      <div className="wrap ftr__top">
        <p className="label">© {year} AR AJANS · Adana</p>
        <div className="ftr__tels">
          {[SITE.phone, ...SITE.phones].map((p) => (
            <a key={p} href={telHref(p)} className="ftr__tel">
              {p}
            </a>
          ))}
        </div>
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
