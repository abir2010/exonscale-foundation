import { SectionCard } from "../../components/section-card";
import { env, getAuthEnforcementMode } from "../../lib/env";

export const metadata = {
  title: "Settings"
};

export default function SettingsPage() {
  const authMode = getAuthEnforcementMode();

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <p className="eyebrow">Settings</p>
        <h2>Environment and deployment contract</h2>
        <p>Visibility into frontend runtime configuration consumed by the control surface.</p>
      </section>

      <SectionCard title="Runtime Variables" description="Non-secret public runtime values">
        <dl className="definition-list">
          <div>
            <dt>APP_ENV</dt>
            <dd>{env.NEXT_PUBLIC_APP_ENV}</dd>
          </div>
          <div>
            <dt>API_BASE_URL</dt>
            <dd>{env.NEXT_PUBLIC_API_BASE_URL}</dd>
          </div>
          <div>
            <dt>API_TIMEOUT_MS</dt>
            <dd>{String(env.NEXT_PUBLIC_API_TIMEOUT_MS)}</dd>
          </div>
          <div>
            <dt>AUTH_ENFORCEMENT</dt>
            <dd>{authMode}</dd>
          </div>
        </dl>
      </SectionCard>
    </div>
  );
}
