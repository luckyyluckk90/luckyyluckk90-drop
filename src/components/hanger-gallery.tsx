"use client";

/**
 * Port of askili-urun-galerisi-foto.html — rod + hanging garments only.
 * Product photos/variants come from that file (not Drop catalogue).
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

type Variant = { n: string; c: string; f: string; price: number };
type HangKey = "white" | "pink";

/** hx = hanger hook; tagX/tagY = right collar attach (from image alpha) */
const IMG: Record<
  HangKey,
  { a: number; hx: number; tagX: number; tagY: number; s: string }
> = {
  white: { a: 0.7132, hx: 0.473, tagX: 0.495, tagY: 0.148, s: "/hang/white.webp" },
  pink: { a: 0.5408, hx: 0.406, tagX: 0.455, tagY: 0.118, s: "/hang/pink.webp" },
};

const W: Variant[] = [
  { n: "Beyaz Tee", c: "#f2f2f2", f: "none", price: 449 },
  { n: "Gri Tee", c: "#c4c4c4", f: "brightness(.78)", price: 449 },
  { n: "Antrasit Tee", c: "#4a4a4a", f: "brightness(.32)", price: 479 },
];

const P: Variant[] = [
  { n: "Pembe Tee", c: "#e58a92", f: "none", price: 469 },
  { n: "Mavi Tee", c: "#5b7fd1", f: "hue-rotate(225deg) saturate(1.1)", price: 469 },
  { n: "Yeşil Tee", c: "#6ab36f", f: "hue-rotate(130deg)", price: 469 },
  { n: "Siyah Tee", c: "#1c1c20", f: "saturate(0) brightness(.22)", price: 499 },
];

function formatHangPrice(price: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(price);
}

const ITEMS: { k: HangKey; vs: Variant[]; v: number }[] = [
  { k: "white", vs: W, v: 0 },
  { k: "pink", vs: P, v: 0 },
  { k: "pink", vs: P, v: 1 },
  { k: "white", vs: W, v: 1 },
  { k: "pink", vs: P, v: 2 },
  { k: "pink", vs: P, v: 3 },
  { k: "white", vs: W, v: 2 },
];

const N = ITEMS.length;

function itemName(i: number) {
  return ITEMS[i].vs[ITEMS[i].v].n;
}

function itemPrice(i: number) {
  return ITEMS[i].vs[ITEMS[i].v].price;
}

export function HangerGallery() {
  const stageRef = useRef<HTMLDivElement>(null);
  const rodRef = useRef<HTMLDivElement>(null);
  const tagsRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [sel, setSel] = useState(-1);
  const [side, setSide] = useState<"f" | "b">("f");
  const [tick, setTick] = useState(0);

  const paint = useCallback(
    (i: number) => {
      const el = itemRefs.current[i];
      if (!el) return;
      const pic = el.querySelector<HTMLImageElement>(".hang-gallery__pic");
      if (!pic) return;
      pic.style.filter = ITEMS[i].vs[ITEMS[i].v].f;
      pic.classList.toggle("hang-gallery__pic--back", i === sel && side === "b");
      el.setAttribute(
        "aria-label",
        `${itemName(i)} · ${formatHangPrice(itemPrice(i))}`,
      );
      const priceEl = el.querySelector<HTMLElement>(".hang-gallery__price");
      if (priceEl) priceEl.textContent = formatHangPrice(itemPrice(i));
    },
    [sel, side],
  );

  const layout = useCallback(() => {
    const stage = stageRef.current;
    const rod = rodRef.current;
    const tags = tagsRef.current;
    if (!stage || !rod) return;

    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    if (vw < 40 || vh < 40) return;

    const cx = vw / 2;
    const rodY = Math.max(18, vh * 0.08);
    const gap = Math.min(152, (vw * 0.94) / N);
    // Fill most of the hang stage so garments dominate the header band
    const H = Math.min(vh - rodY - 16, vw * 0.58, 340);

    rod.style.left = `${cx - (gap * N) / 2 - 40}px`;
    rod.style.width = `${gap * N + 80}px`;
    rod.style.top = `${rodY - 3}px`;

    let selW = 0;
    let selS = 1;

    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      const im = IMG[ITEMS[i].k];
      const w = H * im.a;
      const slot = cx + (i - (N - 1) / 2) * gap;
      el.style.width = `${w}px`;
      el.style.height = `${H}px`;

      if (sel < 0) {
        el.style.transform = `translate(${slot - im.hx * w}px, ${rodY}px) scale(1)`;
        el.style.zIndex = String(i + 1);
        el.classList.remove("hang-gallery__item--off", "hang-gallery__item--sel");
      } else if (i === sel) {
        // Always zoom in (never shrink) when focusing a hanger item
        const target = Math.min((vh * 1.15) / H, (vw * 0.78) / w, 2.35);
        const sc = Math.max(1.55, target);
        selW = w;
        selS = sc;
        el.style.transform = `translate(${cx - w / 2}px, ${vh * 0.02}px) scale(${sc})`;
        el.style.zIndex = "20";
        el.classList.add("hang-gallery__item--sel");
        el.classList.remove("hang-gallery__item--off");
      } else {
        el.style.transform = `translate(${
          slot - im.hx * w + (i < sel ? -70 : 70)
        }px, ${rodY}px) scale(1)`;
        el.style.zIndex = "1";
        el.classList.add("hang-gallery__item--off");
        el.classList.remove("hang-gallery__item--sel");
      }
    });

    if (tags) {
      tags.style.left = `${cx + (selW * selS) / 2 + 24}px`;
      tags.style.top = `${vh * 0.08}px`;
    }
  }, [sel]);

  useLayoutEffect(() => {
    for (let i = 0; i < N; i++) paint(i);
    layout();
    const id = requestAnimationFrame(() => layout());
    return () => cancelAnimationFrame(id);
  }, [layout, paint, tick]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => layout());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [layout]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSel(-1);
        setSide("f");
      }
      if (sel < 0) return;
      if (e.key === "ArrowLeft") {
        setSel((s) => (s - 1 + N) % N);
        setSide("f");
      }
      if (e.key === "ArrowRight") {
        setSel((s) => (s + 1) % N);
        setSide("f");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel]);

  const open = (i: number) => {
    setSel(i);
    setSide("f");
  };

  const close = () => {
    if (sel < 0) return;
    setSel(-1);
    setSide("f");
  };

  const setVariant = (k: number) => {
    if (sel < 0) return;
    ITEMS[sel].v = k;
    setTick((t) => t + 1);
  };

  const flip = (s: "f" | "b") => {
    if (sel < 0 || s === side) return;
    const el = itemRefs.current[sel];
    const inn = el?.querySelector<HTMLElement>(".hang-gallery__in");
    if (inn) inn.style.transform = "rotateY(90deg)";
    window.setTimeout(() => {
      setSide(s);
      if (inn) inn.style.transform = "";
    }, 220);
  };

  return (
    <div
      ref={stageRef}
      className={
        sel >= 0 ? "hang-gallery hang-gallery--focus" : "hang-gallery"
      }
      onClick={close}
    >
      <div ref={rodRef} className="hang-gallery__rod" aria-hidden="true" />

      <div
        ref={tagsRef}
        className="hang-gallery__tags"
        onClick={(e) => e.stopPropagation()}
      >
        {sel >= 0
          ? ITEMS[sel].vs.map((c, k) => (
              <button
                key={`${sel}-${c.n}-${k}`}
                type="button"
                className="hang-gallery__tag"
                style={{ background: c.c }}
                aria-label={c.n}
                aria-pressed={k === ITEMS[sel].v}
                onClick={() => setVariant(k)}
              />
            ))
          : null}
      </div>

      {ITEMS.map((it, i) => {
        const im = IMG[it.k];
        return (
          <button
            key={`${it.k}-${i}`}
            type="button"
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="hang-gallery__item"
            aria-label={`${itemName(i)} · ${formatHangPrice(itemPrice(i))}`}
            onClick={(e) => {
              e.stopPropagation();
              if (i !== sel) open(i);
            }}
          >
            <span className="hang-gallery__in">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="hang-gallery__sh" src={im.s} alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="hang-gallery__pic" src={im.s} alt="" />
              <span
                className="hang-gallery__price-tag"
                aria-hidden="true"
                style={{
                  left: `${im.tagX * 100}%`,
                  top: `${im.tagY * 100}%`,
                  animationDelay: `${-((i % 5) * 0.45)}s`,
                  animationDuration: `${2.4 + (i % 3) * 0.35}s`,
                }}
              >
                <span className="hang-gallery__price-string" />
                <span className="hang-gallery__price">
                  {formatHangPrice(itemPrice(i))}
                </span>
              </span>
            </span>
          </button>
        );
      })}

      {sel >= 0 ? (
        <div
          className="hang-gallery__seg"
          role="group"
          aria-label="Görünüm"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            data-s="f"
            aria-pressed={side === "f"}
            className={
              side === "f"
                ? "hang-gallery__seg-btn hang-gallery__seg-btn--on"
                : "hang-gallery__seg-btn"
            }
            onClick={() => flip("f")}
          >
            Front
          </button>
          <button
            type="button"
            data-s="b"
            aria-pressed={side === "b"}
            className={
              side === "b"
                ? "hang-gallery__seg-btn hang-gallery__seg-btn--on"
                : "hang-gallery__seg-btn"
            }
            onClick={() => flip("b")}
          >
            Back
          </button>
        </div>
      ) : null}

      {sel >= 0 ? (
        <>
          <button
            type="button"
            className="hang-gallery__nav hang-gallery__nav--prev"
            aria-label="Önceki"
            onClick={(e) => {
              e.stopPropagation();
              open((sel - 1 + N) % N);
            }}
          >
            ←
          </button>
          <button
            type="button"
            className="hang-gallery__nav hang-gallery__nav--next"
            aria-label="Sonraki"
            onClick={(e) => {
              e.stopPropagation();
              open((sel + 1) % N);
            }}
          >
            →
          </button>
        </>
      ) : null}
    </div>
  );
}
