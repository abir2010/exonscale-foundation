"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="page-stack">
      <section className="hero-panel danger-panel">
        <p className="eyebrow">Error</p>
        <h2>Control surface request failed</h2>
        <p>Try again. If this persists, verify API deployment and environment wiring.</p>
        <button className="inline-button" type="button" onClick={reset}>
          Retry request
        </button>
      </section>
    </div>
  );
}
