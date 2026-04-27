import { MetricCard } from "../components/metric-card";
import { SectionCard } from "../components/section-card";
import { ApiClientError, fetchApiHealth, fetchAutomationJobs } from "../lib/api";

export default async function HomePage() {
  let healthLabel = "Unreachable";
  let healthTone: "good" | "warn" | "bad" = "bad";
  let pipelineLabel = "Unknown";

  try {
    const [health, jobs] = await Promise.all([fetchApiHealth(), fetchAutomationJobs()]);
    healthLabel = `${health.service} (${health.status})`;
    healthTone = health.status === "ok" ? "good" : "warn";
    pipelineLabel = `${jobs.items.length} jobs registered`;
  } catch (error) {
    if (error instanceof ApiClientError) {
      pipelineLabel = `API failure (${error.status})`;
    } else {
      pipelineLabel = "API failure";
    }
  }

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <p className="eyebrow">EXO-3 Frontend Foundation</p>
        <h2>Production-ready Next.js baseline for automation operations.</h2>
        <p>
          This foundation ships an operator shell, resilient API client contracts, and Vercel-ready
          deployment defaults for ExonScale.
        </p>
      </section>

      <section className="metric-grid" aria-label="Foundation health metrics">
        <MetricCard label="API Health" value={healthLabel} tone={healthTone} />
        <MetricCard label="Automation Jobs" value={pipelineLabel} tone="default" />
        <MetricCard label="Frontend Runtime" value="Next.js App Router" tone="default" />
      </section>

      <section className="content-grid">
        <SectionCard title="Delivery Tracks" description="Execution paths owned for production readiness">
          <ul className="plain-list">
            <li>Operator navigation shell with responsive layout</li>
            <li>Typed API client with timeout and error normalization</li>
            <li>Explicit loading, error, and not-found experience</li>
            <li>Environment contract for web-to-API deployment wiring</li>
          </ul>
        </SectionCard>

        <SectionCard title="Immediate Risks" description="Front-end specific technical risk watchlist">
          <ul className="plain-list">
            <li>Auth middleware integration remains pending and blocks tenant-safe rollout.</li>
            <li>No synthetic E2E checks yet for critical operator navigation paths.</li>
            <li>Automation API endpoints are scaffold-only; data model contract still fluid.</li>
          </ul>
        </SectionCard>
      </section>
    </div>
  );
}
