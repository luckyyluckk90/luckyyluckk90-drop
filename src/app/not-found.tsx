import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="not-found__brand">Drop</p>
      <h1 id="not-found-title">Page not found</h1>
      <p>This path is empty for now. Head back home.</p>
      <Link href="/" className="not-found__link">
        Back to Drop
      </Link>
    </section>
  );
}
