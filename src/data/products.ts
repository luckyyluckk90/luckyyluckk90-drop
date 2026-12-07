/**
 * Drop catalogue — EDIT THIS FILE to change categories & products.
 */

export type ProductSize = "XS" | "S" | "M" | "L" | "XL" | "XXL";

export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type Product = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  compareAtCents?: number | null;
  currency: "USD" | "EUR" | "TRY";
  imageUrl: string | null;
  imageBackUrl?: string | null;
  accentColor: string;
  modelUrl?: string | null;
  sizes: ProductSize[];
  available: boolean;
  featured?: boolean;
  /** Optional override; otherwise discount % is shown when compareAt set. */
  badge?: string | null;
};

export const CATEGORIES: Category[] = [
  { id: "forma", name: "Forma", slug: "forma" },
  { id: "sweatshirt", name: "Sweatshirt", slug: "sweatshirt" },
];

const SIZES: ProductSize[] = ["S", "M", "L", "XL", "XXL"];

export const PRODUCTS: Product[] = [
  {
    id: "forma-bursaspor-cream",
    categoryId: "forma",
    name: "Bursaspor Vizyon Forma",
    slug: "bursaspor-vizyon-forma",
    description: "Krem damask desenli iç saha formu. Hafif kumaş, resmi kulüp çizgisi.",
    priceCents: 249900,
    compareAtCents: 329900,
    currency: "TRY",
    imageUrl: "/products/jerseys/cream-front.webp",
    imageBackUrl: "/products/jerseys/cream-back.webp",
    accentColor: "#2f3a28",
    sizes: SIZES,
    available: true,
    featured: true,
    badge: "Yeni",
  },
  {
    id: "forma-bursaspor-blue",
    categoryId: "forma",
    name: "Bursaspor Mavi Forma",
    slug: "bursaspor-mavi-forma",
    description: "Mavi motifli deplasman formu. Maç ve sokak için net siluet.",
    priceCents: 249900,
    compareAtCents: 319900,
    currency: "TRY",
    imageUrl: "/products/jerseys/blue-front.webp",
    imageBackUrl: "/products/jerseys/blue-back.webp",
    accentColor: "#0a3d66",
    sizes: SIZES,
    available: true,
    featured: true,
  },
  {
    id: "forma-bursaspor-black",
    categoryId: "forma",
    name: "Bursaspor Siyah Polo",
    slug: "bursaspor-siyah-polo",
    description: "Siyah uzun kollu polo. Günlük kullanım için sade, sert duruş.",
    priceCents: 269900,
    compareAtCents: 349900,
    currency: "TRY",
    imageUrl: "/products/jerseys/black-front.webp",
    imageBackUrl: "/products/jerseys/black-back.webp",
    accentColor: "#111111",
    sizes: SIZES,
    available: true,
    featured: true,
  },
  {
    id: "forma-bursaspor-cream-alt",
    categoryId: "forma",
    name: "Bursaspor Vizyon Away",
    slug: "bursaspor-vizyon-away",
    description: "Vizyon serisinin alternatif kesimi. Aynı desen, daha sade yaka.",
    priceCents: 239900,
    compareAtCents: 309900,
    currency: "TRY",
    imageUrl: "/products/jerseys/cream-front.webp",
    imageBackUrl: "/products/jerseys/cream-back.webp",
    accentColor: "#3a4034",
    sizes: SIZES,
    available: true,
    featured: true,
  },
  {
    id: "forma-bursaspor-blue-alt",
    categoryId: "forma",
    name: "Bursaspor Mavi Away",
    slug: "bursaspor-mavi-away",
    description: "Deplasman formunun arka vurgulu versiyonu. Rahat kalıp.",
    priceCents: 239900,
    compareAtCents: 299900,
    currency: "TRY",
    imageUrl: "/products/jerseys/blue-front.webp",
    imageBackUrl: "/products/jerseys/blue-back.webp",
    accentColor: "#0c4a78",
    sizes: SIZES,
    available: true,
    featured: false,
  },
  {
    id: "sweat-wolf-headphones",
    categoryId: "sweatshirt",
    name: "Wolf Headphones Hoodie",
    slug: "wolf-headphones-hoodie",
    description: "Oversize kapüşonlu sweat. Kulaklıklı kurt baskısı, yumuşak iç yüzey.",
    priceCents: 189900,
    compareAtCents: 249900,
    currency: "TRY",
    imageUrl: "/products/hoodies/wolf-headphones.jpg",
    accentColor: "#1c1c1c",
    sizes: SIZES,
    available: true,
    featured: true,
    badge: "Yeni",
  },
  {
    id: "sweat-wolf-ice",
    categoryId: "sweatshirt",
    name: "Wolf Ice Hoodie",
    slug: "wolf-ice-hoodie",
    description: "Soğuk tonlu grafik hoodie. Kalın kumaş, günlük sokak kesimi.",
    priceCents: 189900,
    compareAtCents: 239900,
    currency: "TRY",
    imageUrl: "/products/hoodies/wolf-ice.jpg",
    accentColor: "#3d4f5c",
    sizes: SIZES,
    available: true,
    featured: true,
  },
  {
    id: "sweat-wolf-cosmos",
    categoryId: "sweatshirt",
    name: "Wolf Cosmos Hoodie",
    slug: "wolf-cosmos-hoodie",
    description: "Kozmik baskılı kapüşonlu. Orta kalınlık, dört mevsim kullanım.",
    priceCents: 179900,
    compareAtCents: 229900,
    currency: "TRY",
    imageUrl: "/products/hoodies/wolf-cosmos.jpg",
    accentColor: "#2a2540",
    sizes: SIZES,
    available: true,
    featured: true,
  },
  {
    id: "sweat-wolf-yin-yang",
    categoryId: "sweatshirt",
    name: "Wolf Yin Yang Hoodie",
    slug: "wolf-yin-yang-hoodie",
    description: "Yin-yang kurt baskılı sweat. Kontrast grafik, rahat kalıp.",
    priceCents: 179900,
    compareAtCents: 229900,
    currency: "TRY",
    imageUrl: "/products/hoodies/wolf-yin-yang.jpg",
    accentColor: "#222222",
    sizes: SIZES,
    available: true,
    featured: true,
  },
  {
    id: "forma-bursaspor-black-alt",
    categoryId: "forma",
    name: "Bursaspor Siyah Away",
    slug: "bursaspor-siyah-away",
    description: "Siyah polo serisinin arka detaylı hali. Antrenman ve şehir için.",
    priceCents: 259900,
    compareAtCents: 329900,
    currency: "TRY",
    imageUrl: "/products/jerseys/black-front.webp",
    imageBackUrl: "/products/jerseys/black-back.webp",
    accentColor: "#1a1a1a",
    sizes: SIZES,
    available: true,
    featured: false,
  },
];
