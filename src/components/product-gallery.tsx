"use client";

import { useState } from "react";
import type { Product } from "@/lib/product";

type Props = {
  product: Product;
};

export function ProductGallery({ product }: Props) {
  const views = [
    product.imageUrl ? { id: "front", label: "Ön", src: product.imageUrl } : null,
    product.imageBackUrl
      ? { id: "back", label: "Arka", src: product.imageBackUrl }
      : null,
  ].filter(Boolean) as { id: string; label: string; src: string }[];

  const [active, setActive] = useState(views[0]?.id ?? "front");
  const current = views.find((v) => v.id === active) ?? views[0];

  return (
    <div className="product-gallery">
      <div className="product-gallery__stage" aria-hidden="true">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current.src} alt="" key={current.id} />
        ) : (
          <span className="product-media__placeholder">Drop</span>
        )}
      </div>
      {views.length > 1 ? (
        <div className="product-gallery__thumbs" role="tablist" aria-label="Görünüm">
          {views.map((view) => (
            <button
              key={view.id}
              type="button"
              role="tab"
              aria-selected={active === view.id}
              className={
                active === view.id
                  ? "product-gallery__thumb product-gallery__thumb--active"
                  : "product-gallery__thumb"
              }
              onClick={() => setActive(view.id)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={view.src} alt="" />
              <span>{view.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
