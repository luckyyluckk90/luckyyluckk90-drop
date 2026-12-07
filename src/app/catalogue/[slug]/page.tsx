import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartForm } from "@/components/add-to-cart-form";
import { ProductGallery } from "@/components/product-gallery";
import {
  formatMoney,
  formatPrice,
  getCategoryById,
  getDiscountPercent,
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
  const discount = getDiscountPercent(product);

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
        <ProductGallery product={product} />

        <div className="product-detail__info">
          {category ? (
            <p className="product-detail__category">{category.name}</p>
          ) : null}
          <h1 id="product-title">{product.name}</h1>
          <p className="product-detail__price-row">
            <span className="product-detail__price">{formatPrice(product)}</span>
            {product.compareAtCents ? (
              <span className="product-detail__compare">
                {formatMoney(product.compareAtCents, product.currency)}
              </span>
            ) : null}
            {discount != null ? (
              <span className="product-detail__discount">%{discount}</span>
            ) : product.badge ? (
              <span className="product-detail__discount">{product.badge}</span>
            ) : null}
          </p>
          <p className="product-detail__desc">{product.description}</p>
          <p className="product-detail__sizes">
            Mevcut bedenler: {product.sizes.join(", ")}
          </p>
          <AddToCartForm product={product} />
        </div>
      </div>
    </section>
  );
}
