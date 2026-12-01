import { cookies } from "next/headers";
import {
  formatPrice,
  getProductById,
  type Product,
  type ProductSize,
} from "@/lib/product";

export const CART_COOKIE = "drop_cart";

export type CartLine = {
  productId: string;
  size: ProductSize;
  quantity: number;
};

export type CartLineView = CartLine & {
  product: Product;
  lineTotalCents: number;
  lineTotalLabel: string;
};

function parseCart(raw: string | undefined): CartLine[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((row) => {
        if (!row || typeof row !== "object") return null;
        const r = row as Record<string, unknown>;
        const productId = typeof r.productId === "string" ? r.productId : null;
        const size = typeof r.size === "string" ? (r.size as ProductSize) : null;
        const quantity =
          typeof r.quantity === "number" && Number.isFinite(r.quantity)
            ? Math.max(1, Math.floor(r.quantity))
            : null;
        if (!productId || !size || !quantity) return null;
        return { productId, size, quantity } satisfies CartLine;
      })
      .filter((line): line is CartLine => line !== null);
  } catch {
    return [];
  }
}

export async function readCart(): Promise<CartLine[]> {
  const jar = await cookies();
  return parseCart(jar.get(CART_COOKIE)?.value);
}

export async function writeCart(lines: CartLine[]): Promise<void> {
  const jar = await cookies();
  const cleaned = lines.filter((l) => l.quantity > 0);
  if (cleaned.length === 0) {
    jar.delete(CART_COOKIE);
    return;
  }
  jar.set(CART_COOKIE, JSON.stringify(cleaned), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getCartCount(): Promise<number> {
  const lines = await readCart();
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export async function getCartView(): Promise<{
  lines: CartLineView[];
  totalCents: number;
  totalLabel: string;
  currency: Product["currency"] | "TRY";
}> {
  const lines = await readCart();
  const views: CartLineView[] = [];
  let totalCents = 0;
  let currency: Product["currency"] = "TRY";

  for (const line of lines) {
    const product = getProductById(line.productId);
    if (!product || !product.available) continue;
    const lineTotalCents = product.priceCents * line.quantity;
    totalCents += lineTotalCents;
    currency = product.currency;
    views.push({
      ...line,
      product,
      lineTotalCents,
      lineTotalLabel: formatPrice(
        { ...product, priceCents: lineTotalCents },
        "tr-TR",
      ),
    });
  }

  return {
    lines: views,
    totalCents,
    totalLabel: new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency,
    }).format(totalCents / 100),
    currency,
  };
}
