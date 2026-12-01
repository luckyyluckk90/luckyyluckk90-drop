import Link from "next/link";

export default function HomePage() {
  return (
    <section className="home" aria-labelledby="home-brand">
      <h1 id="home-brand" className="home__brand">
        Drop
      </h1>
      <p className="home__lead">
        Giyim mağazası. Katalog hazır; görsel kimlik birlikte netleşecek.
      </p>
      <p className="home__cta">
        <Link href="/catalogue" className="btn btn--primary">
          Kataloğa bak
        </Link>
      </p>
    </section>
  );
}
