# EXO-4 Risk Register (Backend)

| ID | Risk | Impact | Likelihood | Mitigation | Owner |
|---|---|---|---|---|---|
| B1 | Current API protection is token-based only and lacks principal/role authorization | Critical | Medium | Add identity-backed auth and route-level policy enforcement | CTO |
| B2 | MongoDB outage blocks job writes and can degrade product operations | High | Medium | Add connection monitoring, retries, and degraded-mode runbooks | Platform |
| B3 | Integration connection lifecycle not yet implemented | High | Medium | Prioritize tenant-safe connection CRUD and secret storage abstraction | CTO |
| B4 | Contract drift between frontend assumptions and backend payload updates | High | Medium | Add shared API schema package or automated contract test suite | Engineering |
| B5 | Missing structured telemetry hinders root-cause analysis during incidents | Medium | Medium | Export request logs/metrics and establish alert thresholds | Platform |
