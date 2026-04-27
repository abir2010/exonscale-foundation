import type { ReactNode } from "react";

export function MetricCard({
  label,
  value,
  tone = "default",
  detail
}: {
  label: string;
  value: string;
  tone?: "default" | "good" | "warn" | "bad";
  detail?: ReactNode;
}) {
  return (
    <section className={`metric-card metric-${tone}`}>
      <p className="metric-label">{label}</p>
      <p className="metric-value">{value}</p>
      {detail ? <div className="metric-detail">{detail}</div> : null}
    </section>
  );
}
