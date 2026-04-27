# EXO-11 Risk Register (Outreach Engine)

| ID | Risk | Impact | Likelihood | Mitigation | Owner |
|---|---|---|---|---|---|
| O1 | In-process timer loop can miss sends during deployment or process restarts | High | Medium | Migrate delayed-send execution to durable external queue worker | CTO |
| O2 | Missing Resend webhook ingestion means delivery state is send-accepted, not final delivered/bounced outcome | High | Medium | Implement webhook endpoint, signature verification, and status reconciliation | Engineering |
| O3 | Shared fallback in-memory queue is not horizontally scalable and not suitable for production | High | Low | Gate fallback to non-production and enforce Mongo/queue dependency in production | Platform |
| O4 | No per-tenant throttling could breach provider limits during burst campaigns | Medium | Medium | Add tenant/provider rate limiting and concurrency caps in dispatch engine | CTO |
| O5 | Retry policy may amplify bad payload issues without content validation safeguards | Medium | Medium | Add pre-send linting/validation and classify permanent payload failures early | Engineering |
