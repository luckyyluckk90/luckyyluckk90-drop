"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { readCart, writeCart, type CartLine } from "@/lib/cart";
import { getProductById, type ProductSize } from "@/lib/product";

const SIZES: ProductSize[] = ["XS", "S", "M", "L", "XL", "XXL"];

function isSize(value: string): value is ProductSize {
  return (SIZES as string[]).includes(value);
}

export type AddToCartState = {
  error?: string;
  ok?: boolean;
};

export async function addToCartAction(
  _prev: AddToCartState,
  formData: FormData,
): Promise<AddToCartState> {
  const productId = String(formData.get("productId") ?? "");
  const sizeRaw = String(formData.get("size") ?? "");
  const qtyRaw = Number(formData.get("quantity") ?? 1);
  const redirectTo = String(formData.get("redirectTo") ?? "");

  const product = getProductById(productId);
  if (!product || !product.available) {
    return { error: "Ürün bulunamadı." };
  }
  if (!isSize(sizeRaw) || !product.sizes.includes(sizeRaw)) {
    return { error: "Geçerli bir beden seçin." };
  }

  const quantity = Number.isFinite(qtyRaw)
    ? Math.min(10, Math.max(1, Math.floor(qtyRaw)))
    : 1;

  const lines = await readCart();
  const existing = lines.find(
    (l) => l.productId === productId && l.size === sizeRaw,
  );
  if (existing) {
    existing.quantity = Math.min(10, existing.quantity + quantity);
  } else {
    const next: CartLine = { productId, size: sizeRaw, quantity };
    lines.push(next);
  }

  await writeCart(lines);
  revalidatePath("/", "layout");

  if (redirectTo === "cart") {
    redirect("/cart");
  }

  return { ok: true };
}

export async function updateCartLineAction(formData: FormData): Promise<void> {
  const productId = String(formData.get("productId") ?? "");
  const sizeRaw = String(formData.get("size") ?? "");
  const qtyRaw = Number(formData.get("quantity") ?? 0);

  if (!isSize(sizeRaw)) return;

  const lines = await readCart();
  const next = lines
    .map((line) => {
      if (line.productId !== productId || line.size !== sizeRaw) return line;
      const quantity = Number.isFinite(qtyRaw)
        ? Math.min(10, Math.max(0, Math.floor(qtyRaw)))
        : 0;
      return { ...line, quantity };
    })
    .filter((line) => line.quantity > 0);

  await writeCart(next);
  revalidatePath("/", "layout");
}

export async function removeCartLineAction(formData: FormData): Promise<void> {
  const productId = String(formData.get("productId") ?? "");
  const sizeRaw = String(formData.get("size") ?? "");
  if (!isSize(sizeRaw)) return;

  const lines = await readCart();
  await writeCart(
    lines.filter((l) => !(l.productId === productId && l.size === sizeRaw)),
  );
  revalidatePath("/", "layout");
}

export async function clearCartAction(): Promise<void> {
  await writeCart([]);
  revalidatePath("/", "layout");
}

/** Checkout / confirm cart — requires account. */
export async function confirmCartAction(): Promise<void> {
  if (!(await isAuthenticated())) {
    redirect("/login?next=/cart&tab=register");
  }

  // Ödeme akışı henüz yok; girişli kullanıcıya hesap özetine yönlendir.
  redirect("/account?checkout=1");
}
