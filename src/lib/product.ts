/**
 * Catalogue helpers. Seed data lives in `src/data/products.ts` — edit that file
 * to change categories/products without touching pages.
 */

import {
  CATEGORIES,
  PRODUCTS,
  type Category,
  type Product,
  type ProductSize,
} from "@/data/products";

export type { Category, Product, ProductSize };
export { CATEGORIES, PRODUCTS };

export function formatPrice(product: Product, locale = "tr-TR"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: product.currency,
  }).format(product.priceCents / 100);
}

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function listAvailableProducts(categorySlug?: string | null): Product[] {
  const category = categorySlug ? getCategoryBySlug(categorySlug) : undefined;
  return PRODUCTS.filter((p) => {
    if (!p.available) return false;
    if (category && p.categoryId !== category.id) return false;
    return true;
  });
}

export function listProductSlugs(): string[] {
  return PRODUCTS.filter((p) => p.available).map((p) => p.slug);
}
