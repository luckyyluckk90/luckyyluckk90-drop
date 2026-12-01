import type { Metadata } from "next";
import { CategoryNav } from "@/components/category-nav";
import { ProductCard } from "@/components/product-card";
import {
  getCategoryBySlug,
  listAvailableProducts,
} from "@/lib/product";

export const metadata: Metadata = {
  title: "Katalog",
  description: "Drop giyim kataloğu — polar, kazak, t-shirt ve daha fazlası.",
};

type Props = {
  searchParams: Promise<{ kategori?: string }>;
};

export default async function CataloguePage({ searchParams }: Props) {
  const { kategori } = await searchParams;
  const categorySlug = kategori?.trim() || null;
  const category = categorySlug ? getCategoryBySlug(categorySlug) : undefined;
  const products = listAvailableProducts(category ? category.slug : null);

  return (
    <section className="catalogue" aria-labelledby="catalogue-title">
      <header className="catalogue__header">
        <h1 id="catalogue-title">Katalog</h1>
        <p className="catalogue__lead">
          {category
            ? `${category.name} ürünleri. Kategoriler tek veri dosyasından yönetilir.`
            : "Giyim ürünleri — polar, kazak, t-shirt. Yeni kategori eklemek için veri dosyasını düzenlemeniz yeterli."}
        </p>
      </header>

      <CategoryNav activeSlug={category?.slug ?? null} />

      {products.length === 0 ? (
        <p className="catalogue__empty">Bu kategoride ürün yok.</p>
      ) : (
        <ul className="product-grid">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
