import Link from "next/link";
import { isAuthenticated } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";

export async function SiteHeader() {
  const [signedIn, cartCount] = await Promise.all([
    isAuthenticated(),
    getCartCount(),
  ]);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-wordmark" aria-label="Drop home">
          Drop
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link href="/catalogue">Katalog</Link>
          <Link href="/cart">
            Sepet{cartCount > 0 ? ` (${cartCount})` : ""}
          </Link>
          {signedIn ? (
            <Link href="/account">Hesap</Link>
          ) : (
            <Link href="/login">Giriş</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
