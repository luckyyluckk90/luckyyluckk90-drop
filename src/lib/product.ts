/**
 * Placeholder product model for Drop clothing.
 * Extend with catalogue, variants, and inventory later.
 */

export type ProductSize = "XS" | "S" | "M" | "L" | "XL" | "XXL";

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Price in the smallest currency unit (e.g. cents). */
  priceCents: number;
  currency: "USD" | "EUR" | "TRY";
  imageUrl: string | null;
  sizes: ProductSize[];
  /** Soft-deleted / unavailable products stay in the type for later catalogue work. */
  available: boolean;
};

/** Empty seed — real catalogue comes after the design pass. */
export const PRODUCTS: Product[] = [];

export function formatPrice(product: Product, locale = "en"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: product.currency,
  }).format(product.priceCents / 100);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
