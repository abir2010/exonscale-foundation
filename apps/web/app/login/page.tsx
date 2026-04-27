import Link from "next/link";

export const metadata = {
  title: "Login"
};

export default function LoginPage({
  searchParams
}: {
  searchParams?: {
    next?: string;
  };
}) {
  const nextPath = searchParams?.next && searchParams.next.startsWith("/") ? searchParams.next : "/";

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <p className="eyebrow">Authentication Required</p>
        <h2>Operator routes are protected in strict mode.</h2>
        <p>
          Integrate your identity provider and issue `exonscale_session` before enabling strict
          enforcement in production.
        </p>
        <p>
          <Link className="inline-link" href={nextPath}>
            Return to requested route
          </Link>
        </p>
      </section>
    </div>
  );
}
