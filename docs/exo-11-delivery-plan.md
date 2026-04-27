# EXO-11 Delivery Plan (Resend Outreach Engine)

## Phase 0: Implemented in This Heartbeat
- Added outreach message queue model with status lifecycle (`queued`, `sending`, `sent`, `failed`) and retry metadata.
- Added `POST /api/v1/outreach/messages` for validated enqueue with idempotency-key deduplication.
- Added `POST /api/v1/outreach/dispatch` and `GET /api/v1/outreach/dispatch` for on-demand/cron dispatch.
- Implemented Resend transport adapter with sandbox behavior for non-production environments.
- Implemented delayed dispatch loop worker with bounded batch processing and overlap protection.
- Added Vercel cron schedule to call outreach dispatch every minute.
- Added integration tests for enqueue, idempotency, and delayed-send dispatch behavior.

## Phase 1: Immediate Production Hardening
- Move outbound send execution from process timer to durable queue worker (BullMQ/SQS) to survive restarts.
- Persist delivery webhooks for definitive status transitions (delivered, bounced, complained).
- Add tenant/campaign ownership fields and authorization checks on outreach APIs.

## Phase 2: Reliability & Operability
- Add metrics: queue depth, due backlog age, send success rate, retry rate.
- Add alerting for dispatch failure spikes and loop stalling.
- Add dead-letter handling for permanently failed sends with replay tooling.

## Working Agreements
- Every outbound send must be idempotent at API and provider layers.
- Retry policies must distinguish transient failures from permanent provider rejections.
- Any schema/contract updates require test additions in `apps/api/tests`.
