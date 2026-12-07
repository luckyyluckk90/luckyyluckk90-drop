"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { formatPrice, type Category, type Product } from "@/lib/product";

const RackScene = dynamic(
  () => import("@/components/rack-scene").then((m) => m.RackScene),
  {
    ssr: false,
    loading: () => <div className="hanger-rack__loading" aria-hidden="true" />,
  },
);

type Props = {
  category: Category;
  products: Product[];
};

export function HangerRack({ category, products }: Props) {
  const titleId = useId();
  const dialogTitleId = useId();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [rotateY, setRotateY] = useState(0);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const active = products.find((p) => p.id === activeId) ?? null;

  const closeInspect = useCallback(() => {
    setActiveId(null);
    setRotateY(0);
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeInspect();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setRotateY((y) => y - 0.35);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setRotateY((y) => y + 0.35);
      }
    };
    window.addEventListener("keydown", onKey);
    closeBtnRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [active, closeInspect]);

  if (products.length === 0) {
    return (
      <section className="hanger-rack" aria-labelledby={titleId}>
        <h2 id={titleId} className="hanger-rack__title">
          {category.name}
        </h2>
        <p className="catalogue__empty">Bu kategoride ürün yok.</p>
      </section>
    );
  }

  return (
    <section className="hanger-rack hanger-rack--3d" aria-labelledby={titleId}>
      <header className="hanger-rack__header">
        <h2 id={titleId} className="hanger-rack__title">
          {category.name}
        </h2>
        <p className="hanger-rack__hint">
          Askıda yan yana · tıklayınca incele · sürükle / ← → ile 360° çevir
        </p>
      </header>

      <div className="hanger-rack__viewport">
        <RackScene
          products={products}
          hoveredId={hoveredId}
          activeId={activeId}
          onHover={setHoveredId}
          onSelect={(id) => {
            setActiveId(id);
            setRotateY(0);
          }}
          rotateY={rotateY}
          onDragRotate={(delta) => setRotateY((y) => y + delta)}
        />

        {!active ? (
          <ul className="hanger-rack__sr-list visually-hidden">
            {products.map((product) => (
              <li key={product.id}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(product.id);
                    setRotateY(0);
                  }}
                >
                  {product.name}, {formatPrice(product)}
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {hoveredId && !active ? (
          <div className="hanger-rack__hover-card" aria-live="polite">
            {(() => {
              const product = products.find((p) => p.id === hoveredId);
              if (!product) return null;
              return (
                <>
                  <span className="hanger-rack__hover-name">{product.name}</span>
                  <span className="hanger-rack__hover-price">
                    {formatPrice(product)}
                  </span>
                </>
              );
            })()}
          </div>
        ) : null}
      </div>

      {active ? (
        <div
          className="hanger-inspect hanger-inspect--docked"
          role="dialog"
          aria-modal="true"
          aria-labelledby={dialogTitleId}
        >
          <div className="hanger-inspect__dock">
            <button
              ref={closeBtnRef}
              type="button"
              className="hanger-inspect__close"
              onClick={closeInspect}
            >
              Kapat
            </button>
            <p className="hanger-inspect__category">{category.name}</p>
            <h3 id={dialogTitleId} className="hanger-inspect__name">
              {active.name}
            </h3>
            <p className="hanger-inspect__price">{formatPrice(active)}</p>
            <p className="hanger-inspect__help">
              Sürükle veya ← → ile 360° çevir (ön/arka) · Escape ile kapat
            </p>
            <div className="hanger-inspect__actions">
              <Link
                href={`/catalogue/${active.slug}`}
                className="btn btn--primary"
              >
                Detaya git
              </Link>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={closeInspect}
              >
                Askıya dön
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
