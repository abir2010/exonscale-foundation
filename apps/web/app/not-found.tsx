import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-stack">
      <section className="hero-panel">
        <p className="eyebrow">404</p>
        <h2>Route not found</h2>
        <p>The requested operator view does not exist.</p>
        <p>
          <Link className="inline-link" href="/">
            Return to overview
          </Link>
        </p>
      </section>
    </div>
  );
}
