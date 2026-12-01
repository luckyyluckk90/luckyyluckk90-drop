import Link from "next/link";
import { CATEGORIES } from "@/lib/product";

type Props = {
  activeSlug?: string | null;
};

export function CategoryNav({ activeSlug }: Props) {
  return (
    <nav className="category-nav" aria-label="Kategoriler">
      <Link
        href="/catalogue"
        className={
          !activeSlug
            ? "category-nav__link category-nav__link--active"
            : "category-nav__link"
        }
      >
        Tümü
      </Link>
      {CATEGORIES.map((category) => {
        const active = activeSlug === category.slug;
        return (
          <Link
            key={category.id}
            href={`/catalogue?kategori=${category.slug}`}
            className={
              active
                ? "category-nav__link category-nav__link--active"
                : "category-nav__link"
            }
          >
            {category.name}
          </Link>
        );
      })}
    </nav>
  );
}
