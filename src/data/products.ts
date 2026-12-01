/**
 * Drop catalogue — EDIT THIS FILE to change categories & products.
 *
 * How to update (no page edits needed):
 * 1. Add / rename / remove entries in CATEGORIES.
 * 2. Add products in PRODUCTS with a matching `categoryId`.
 * 3. Tomorrow's mix (e.g. sweater / t-shirt / polar) is just new CATEGORIES rows.
 *
 * Seed (today): polar, kazak, t-shirt.
 */

export type ProductSize = "XS" | "S" | "M" | "L" | "XL" | "XXL";

export type Category = {
  /** Stable key products reference via `categoryId`. */
  id: string;
  /** UI label (Turkish ok). */
  name: string;
  /** URL / filter slug. */
  slug: string;
};

export type Product = {
  id: string;
  /** Must match a `Category.id` below. */
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  /** Price in the smallest currency unit (e.g. kuruş / cents). */
  priceCents: number;
  currency: "USD" | "EUR" | "TRY";
  /** Null → UI shows a neutral image placeholder. */
  imageUrl: string | null;
  sizes: ProductSize[];
  available: boolean;
};

/** Categories — swap or extend freely. */
export const CATEGORIES: Category[] = [
  { id: "polar", name: "Polar", slug: "polar" },
  { id: "kazak", name: "Kazak", slug: "kazak" },
  { id: "t-shirt", name: "T-shirt", slug: "t-shirt" },
];

/** Products — append more rows anytime. */
export const PRODUCTS: Product[] = [
  {
    id: "polar-classic-navy",
    categoryId: "polar",
    name: "Klasik Polar",
    slug: "klasik-polar",
    description:
      "Yumuşak dokulu günlük polar. Soğuk havada katman olarak ideal.",
    priceCents: 129900,
    currency: "TRY",
    imageUrl: null,
    sizes: ["S", "M", "L", "XL"],
    available: true,
  },
  {
    id: "polar-zip-grey",
    categoryId: "polar",
    name: "Fermuarlı Polar",
    slug: "fermuarli-polar",
    description: "Yarım fermuarlı polar. Hafif ve nefes alan yapı.",
    priceCents: 149900,
    currency: "TRY",
    imageUrl: null,
    sizes: ["S", "M", "L", "XL", "XXL"],
    available: true,
  },
  {
    id: "kazak-crew-cream",
    categoryId: "kazak",
    name: "Crew Kazak",
    slug: "crew-kazak",
    description: "Yuvarlak yaka örme kazak. Rahat kesim, nötr renk.",
    priceCents: 99900,
    currency: "TRY",
    imageUrl: null,
    sizes: ["XS", "S", "M", "L", "XL"],
    available: true,
  },
  {
    id: "kazak-rollneck",
    categoryId: "kazak",
    name: "Balıkçı Yaka Kazak",
    slug: "balikci-yaka-kazak",
    description: "Kalın örgü balıkçı yaka. Kış katmanlarının temeli.",
    priceCents: 119900,
    currency: "TRY",
    imageUrl: null,
    sizes: ["S", "M", "L", "XL"],
    available: true,
  },
  {
    id: "tee-essential-black",
    categoryId: "t-shirt",
    name: "Essential T-shirt",
    slug: "essential-t-shirt",
    description: "Pamuklu günlük t-shirt. Temel gardırop parçası.",
    priceCents: 44900,
    currency: "TRY",
    imageUrl: null,
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    available: true,
  },
  {
    id: "tee-heavyweight",
    categoryId: "t-shirt",
    name: "Heavyweight T-shirt",
    slug: "heavyweight-t-shirt",
    description: "Kalın pamuk kumaş, düşen omuz kesimi.",
    priceCents: 59900,
    currency: "TRY",
    imageUrl: null,
    sizes: ["S", "M", "L", "XL"],
    available: true,
  },
  {
    id: "tee-longsleeve",
    categoryId: "t-shirt",
    name: "Uzun Kollu T-shirt",
    slug: "uzun-kollu-t-shirt",
    description: "Mevsim geçişleri için uzun kollu pamuklu t-shirt.",
    priceCents: 54900,
    currency: "TRY",
    imageUrl: null,
    sizes: ["S", "M", "L", "XL"],
    available: true,
  },
];
