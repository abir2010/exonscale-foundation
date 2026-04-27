import { SectionCard } from "../../components/section-card";
import { fetchAutomationJobs } from "../../lib/api";

export const metadata = {
  title: "Operations"
};

export default async function OperationsPage() {
  const jobs = await fetchAutomationJobs().catch(() => ({ items: [], meta: { message: "API unavailable" } }));

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <p className="eyebrow">Operations</p>
        <h2>Automation execution inventory</h2>
        <p>Baseline operational surface for active and upcoming automation jobs.</p>
      </section>

      <SectionCard title="Job Registry" description={jobs.meta?.message ?? "Current automation definitions"}>
        {jobs.items.length === 0 ? (
          <p className="empty-state">No jobs are registered yet. API scaffold is active and ready for CRUD wiring.</p>
        ) : (
          <ul className="plain-list">
            {jobs.items.map((job, index) => (
              <li key={job.id ?? `${job.name ?? "job"}-${index}`}>
                {job.name ?? `Job ${index + 1}`} ({job.status ?? "unknown"})
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
