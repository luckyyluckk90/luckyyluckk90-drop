import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartForm } from "@/components/add-to-cart-form";
import {
  formatPrice,
  getCategoryById,
  getProductBySlug,
  listProductSlugs,
} from "@/lib/product";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return listProductSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Ürün bulunamadı" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || !product.available) notFound();

  const category = getCategoryById(product.categoryId);

  return (
    <section className="product-detail" aria-labelledby="product-title">
      <p className="product-detail__crumb">
        <Link href="/catalogue">Katalog</Link>
        {category ? (
          <>
            <span aria-hidden="true"> / </span>
            <Link href={`/catalogue?kategori=${category.slug}`}>
              {category.name}
            </Link>
          </>
        ) : null}
      </p>

      <div className="product-detail__layout">
        <div className="product-media product-media--lg" aria-hidden="true">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt="" />
          ) : (
            <span className="product-media__placeholder">Drop</span>
          )}
        </div>

        <div className="product-detail__info">
          {category ? (
            <p className="product-detail__category">{category.name}</p>
          ) : null}
          <h1 id="product-title">{product.name}</h1>
          <p className="product-detail__price">{formatPrice(product)}</p>
          <p className="product-detail__desc">{product.description}</p>
          <p className="product-detail__sizes">
            Bedenler: {product.sizes.join(", ")}
          </p>
          <AddToCartForm product={product} />
        </div>
      </div>
    </section>
  );
}
