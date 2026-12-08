"use client";

import { useActionState } from "react";
import {
  addToCartAction,
  type AddToCartState,
} from "@/app/actions/cart";
import type { Product, ProductSize } from "@/lib/product";

const initial: AddToCartState = {};

type Props = {
  product: Product;
};

export function AddToCartForm({ product }: Props) {
  const [state, action, pending] = useActionState(addToCartAction, initial);
  const defaultSize: ProductSize = product.sizes[0] ?? "M";
  const returnTo = `/catalogue/${product.slug}`;

  return (
    <form action={action} className="add-to-cart">
      <input type="hidden" name="productId" value={product.id} />
      <input type="hidden" name="returnTo" value={returnTo} />

      <label className="add-to-cart__field">
        <span>Beden</span>
        <select name="size" defaultValue={defaultSize} required>
          {product.sizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>

      <label className="add-to-cart__field">
        <span>Adet</span>
        <input
          type="number"
          name="quantity"
          min={1}
          max={10}
          defaultValue={1}
          required
        />
      </label>

      <div className="add-to-cart__actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? "Ekleniyor…" : "Sepete ekle"}
        </button>
        <button
          type="submit"
          name="redirectTo"
          value="cart"
          className="btn btn--ghost"
          disabled={pending}
        >
          Sepete git
        </button>
      </div>

      {state.error ? <p className="form-error">{state.error}</p> : null}
      {state.ok ? <p className="form-ok">Sepete eklendi.</p> : null}
    </form>
  );
}
