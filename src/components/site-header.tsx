import Link from "next/link";
import { isAuthenticated } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";
import { CATEGORIES } from "@/lib/product";

export async function SiteHeader() {
  const [signedIn, cartCount] = await Promise.all([
    isAuthenticated(),
    getCartCount(),
  ]);

  return (
    <header className="site-header">
      <div className="promo-bar" role="note">
        <p>Ücretsiz kargo · 1.500 TL ve üzeri · 14 gün kolay iade</p>
      </div>

      <div className="site-header__bar">
        <div className="site-header__inner">
          <Link href="/" className="site-wordmark" aria-label="Drop ana sayfa">
            Drop
          </Link>

          <nav className="site-nav" aria-label="Ana menü">
            <Link href="/catalogue">Tüm ürünler</Link>
            {CATEGORIES.map((category) => (
              <Link
                key={category.id}
                href={`/catalogue?kategori=${category.slug}`}
              >
                {category.name}
              </Link>
            ))}
          </nav>

          <div className="site-header__actions">
            {signedIn ? (
              <Link href="/account" className="site-header__action">
                Hesabım
              </Link>
            ) : (
              <Link href="/login" className="site-header__action">
                Giriş
              </Link>
            )}
            <Link href="/cart" className="site-header__cart">
              Sepet
              {cartCount > 0 ? (
                <span className="site-header__cart-count">{cartCount}</span>
              ) : null}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
