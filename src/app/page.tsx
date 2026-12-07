import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { CATEGORIES, listFeaturedProducts } from "@/lib/product";

export default function HomePage() {
  const featured = listFeaturedProducts(8);
  const heroImage = featured[0]?.imageUrl ?? "/products/jerseys/cream-front.webp";

  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-brand">
        <div
          className="home-hero__visual"
          style={{ backgroundImage: `url(${heroImage})` }}
          aria-hidden="true"
        />
        <div className="home-hero__veil" aria-hidden="true" />
        <div className="home-hero__content">
          <p className="home-hero__eyebrow">Yeni sezon</p>
          <h1 id="home-brand" className="home-hero__brand">
            Drop
          </h1>
          <p className="home-hero__lead">
            Forma ve sweatshirt — net fiyat, hızlı seçim.
          </p>
          <div className="home-hero__cta">
            <Link href="/catalogue" className="btn btn--primary">
              Alışverişe başla
            </Link>
            <Link href="/catalogue?kategori=forma" className="btn btn--ghost-light">
              Formalar
            </Link>
          </div>
        </div>
      </section>

      <section className="home-cats" aria-labelledby="home-cats-title">
        <div className="home-section__head home-section__head--row">
          <div>
            <h2 id="home-cats-title">Kategoriler</h2>
            <p>Koleksiyonu filtrele.</p>
          </div>
        </div>
        <div className="home-cats__grid">
          <Link href="/catalogue" className="home-cat">
            <span className="home-cat__name">Tümü</span>
            <span className="home-cat__meta">Tüm ürünler</span>
          </Link>
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={`/catalogue?kategori=${category.slug}`}
              className="home-cat"
            >
              <span className="home-cat__name">{category.name}</span>
              <span className="home-cat__meta">Koleksiyon</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-featured" aria-labelledby="home-featured-title">
        <div className="home-section__head home-section__head--row">
          <div>
            <h2 id="home-featured-title">Öne çıkanlar</h2>
            <p>Seçili stoklar.</p>
          </div>
          <Link href="/catalogue" className="text-link">
            Tümünü gör
          </Link>
        </div>
        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="home-perks" aria-label="Alışveriş avantajları">
        <div className="home-perk">
          <strong>Hızlı kargo</strong>
          <span>Aynı gün kargo</span>
        </div>
        <div className="home-perk">
          <strong>Kolay iade</strong>
          <span>14 gün</span>
        </div>
        <div className="home-perk">
          <strong>Güvenli ödeme</strong>
          <span>Yakında</span>
        </div>
      </section>
    </div>
  );
}
