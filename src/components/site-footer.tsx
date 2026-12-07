import Link from "next/link";
import { CATEGORIES } from "@/lib/product";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand-block">
          <p className="site-footer__brand">Drop</p>
          <p className="site-footer__tagline">
            Forma ve günlük giyim — net fiyat, hızlı teslimat.
          </p>
        </div>

        <div className="site-footer__cols">
          <div>
            <p className="site-footer__heading">Mağaza</p>
            <ul>
              <li>
                <Link href="/catalogue">Katalog</Link>
              </li>
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link href={`/catalogue?kategori=${category.slug}`}>
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/cart">Sepet</Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="site-footer__heading">Hesap</p>
            <ul>
              <li>
                <Link href="/login">Giriş</Link>
              </li>
              <li>
                <Link href="/account">Hesabım</Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="site-footer__heading">Destek</p>
            <ul>
              <li>Aynı gün kargo</li>
              <li>14 gün iade</li>
              <li>info@drop</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="site-footer__bottom">
        <p>© 2026 Drop</p>
      </div>
    </footer>
  );
}
