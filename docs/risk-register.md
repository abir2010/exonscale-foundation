# EXO-3 Risk Register (Frontend)

| ID | Risk | Impact | Likelihood | Mitigation | Owner |
|---|---|---|---|---|---|
| R1 | Strict-mode auth currently checks only session-cookie presence, not token validity | Critical | Medium | Integrate IdP-backed session verification in middleware before production strict rollout | CTO |
| R2 | API contract drift between frontend assumptions and backend payloads | High | Medium | Introduce shared schema package or contract tests for `/healthz` and `/api/v1` | CTO |
| R3 | Missing E2E coverage on operator-critical paths | High | Medium | Add Playwright smoke suite for overview/operations/settings routes | Engineering |
| R4 | Misconfigured public env vars in Vercel leading to runtime failures | Medium | Medium | Enforce env checklist per environment and startup diagnostics page | Platform |
| R5 | Slow incident detection for frontend regressions | Medium | Medium | Wire error tracking + synthetic checks and on-call runbook | CTO |
