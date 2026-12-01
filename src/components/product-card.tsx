import Link from "next/link";
import { formatPrice, getCategoryById, type Product } from "@/lib/product";

type Props = {
  product: Product;
};

export function ProductCard({ product }: Props) {
  const category = getCategoryById(product.categoryId);

  return (
    <article className="product-card">
      <Link href={`/catalogue/${product.slug}`} className="product-card__link">
        <div className="product-media" aria-hidden="true">
          {product.imageUrl ? (
            // Placeholder-ready: swap null imageUrl for real assets later.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt="" />
          ) : (
            <span className="product-media__placeholder">Drop</span>
          )}
        </div>
        <div className="product-card__body">
          {category ? (
            <p className="product-card__category">{category.name}</p>
          ) : null}
          <h2 className="product-card__title">{product.name}</h2>
          <p className="product-card__price">{formatPrice(product)}</p>
        </div>
      </Link>
    </article>
  );
}
