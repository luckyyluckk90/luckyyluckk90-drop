import type { Metadata } from "next";
import Link from "next/link";
import {
  clearCartAction,
  confirmCartAction,
  removeCartLineAction,
  updateCartLineAction,
} from "@/app/actions/cart";
import { isAuthenticated } from "@/lib/auth";
import { getCartView } from "@/lib/cart";
import { formatPrice } from "@/lib/product";

export const metadata: Metadata = {
  title: "Sepet",
  description: "Drop sepeti",
};

export default async function CartPage() {
  const [signedIn, cart] = await Promise.all([
    isAuthenticated(),
    getCartView(),
  ]);

  return (
    <section className="cart" aria-labelledby="cart-title">
      <header className="cart__header">
        <h1 id="cart-title">Sepet</h1>
        <p className="cart__lead">
          {signedIn
            ? "Ürünleri kontrol et — ardından siparişi onayla."
            : "Ürünleri sepete ekleyebilirsin; siparişi onaylamak için giriş gerekir."}
        </p>
      </header>

      {cart.lines.length === 0 ? (
        <div className="cart__empty">
          <p>Sepetiniz boş.</p>
          <Link href="/catalogue" className="btn btn--primary">
            Alışverişe başla
          </Link>
        </div>
      ) : (
        <>
          <ul className="cart-list">
            {cart.lines.map((line) => (
              <li
                key={`${line.productId}-${line.size}`}
                className="cart-list__item"
              >
                <Link
                  href={`/catalogue/${line.product.slug}`}
                  className="cart-list__thumb"
                  aria-hidden="true"
                  tabIndex={-1}
                >
                  {line.product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={line.product.imageUrl} alt="" />
                  ) : (
                    <span className="product-media__placeholder">Drop</span>
                  )}
                </Link>

                <div className="cart-list__main">
                  <Link href={`/catalogue/${line.product.slug}`}>
                    {line.product.name}
                  </Link>
                  <p className="cart-list__meta">
                    Beden {line.size} · {formatPrice(line.product)}
                  </p>
                </div>

                <form action={updateCartLineAction} className="cart-list__qty">
                  <input type="hidden" name="productId" value={line.productId} />
                  <input type="hidden" name="size" value={line.size} />
                  <label>
                    <span className="visually-hidden">Adet</span>
                    <input
                      type="number"
                      name="quantity"
                      min={1}
                      max={10}
                      defaultValue={line.quantity}
                    />
                  </label>
                  <button type="submit" className="btn btn--ghost btn--sm">
                    Güncelle
                  </button>
                </form>

                <p className="cart-list__total">{line.lineTotalLabel}</p>

                <form action={removeCartLineAction}>
                  <input type="hidden" name="productId" value={line.productId} />
                  <input type="hidden" name="size" value={line.size} />
                  <button type="submit" className="btn btn--ghost btn--sm">
                    Kaldır
                  </button>
                </form>
              </li>
            ))}
          </ul>

          <div className="cart__summary">
            <p>
              Ara toplam: <strong>{cart.totalLabel}</strong>
            </p>

            {signedIn ? (
              <>
                <p className="cart__note">Ödeme yakında — şimdilik siparişi onayla.</p>
                <div className="cart__actions">
                  <Link href="/catalogue" className="btn btn--ghost">
                    Alışverişe devam
                  </Link>
                  <form action={clearCartAction}>
                    <button type="submit" className="btn btn--ghost">
                      Sepeti temizle
                    </button>
                  </form>
                  <form action={confirmCartAction}>
                    <button type="submit" className="btn btn--primary">
                      Siparişi onayla
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="purchase-gate">
                <p className="purchase-gate__text">
                  Sepeti onaylamak için giriş yapman veya kayıt olman gerekir.
                </p>
                <div className="purchase-gate__actions">
                  <Link
                    href="/login?next=/cart&tab=register"
                    className="btn btn--primary"
                  >
                    Giriş yap
                  </Link>
                  <Link href="/catalogue" className="btn btn--ghost">
                    Alışverişe devam
                  </Link>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
