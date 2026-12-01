import Link from "next/link";
import { isAuthenticated } from "@/lib/auth";

export async function SiteHeader() {
  const signedIn = await isAuthenticated();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-wordmark" aria-label="Drop home">
          Drop
        </Link>
        <nav className="site-nav" aria-label="Primary">
          {signedIn ? (
            <Link href="/account">Account</Link>
          ) : (
            <Link href="/login">Log in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
