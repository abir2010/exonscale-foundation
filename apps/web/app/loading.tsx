export default function Loading() {
  return (
    <div className="page-stack" aria-busy="true" aria-live="polite">
      <section className="hero-panel loading-panel">
        <p className="eyebrow">Loading</p>
        <h2>Preparing control surface...</h2>
        <p>Fetching runtime status and automation context.</p>
      </section>
    </div>
  );
}
