import Link from "next/link";
import {
  formatMoney,
  formatPrice,
  getCategoryById,
  getDiscountPercent,
  type Product,
} from "@/lib/product";

type Props = {
  product: Product;
};

export function ProductCard({ product }: Props) {
  const category = getCategoryById(product.categoryId);
  const discount = getDiscountPercent(product);
  const badge =
    discount != null
      ? `%${discount}`
      : product.badge?.trim()
        ? product.badge
        : null;

  return (
    <article className="product-card">
      <Link href={`/catalogue/${product.slug}`} className="product-card__link">
        <div className="product-card__media" aria-hidden="true">
          {badge ? <span className="product-card__badge">{badge}</span> : null}
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt=""
              className="product-card__img product-card__img--front"
            />
          ) : (
            <span className="product-media__placeholder">Drop</span>
          )}
          {product.imageBackUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageBackUrl}
              alt=""
              className="product-card__img product-card__img--back"
            />
          ) : null}
        </div>
        <div className="product-card__body">
          <p className="product-card__category">
            {category?.name ?? "Ürün"}
          </p>
          <h2 className="product-card__title">{product.name}</h2>
          <p className="product-card__price-row">
            <span className="product-card__price">{formatPrice(product)}</span>
            {product.compareAtCents ? (
              <span className="product-card__compare">
                {formatMoney(product.compareAtCents, product.currency)}
              </span>
            ) : (
              <span className="product-card__compare product-card__compare--spacer">
                &nbsp;
              </span>
            )}
          </p>
        </div>
      </Link>
    </article>
  );
}
