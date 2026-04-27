# EXO-4 Architecture Blueprint (Backend API & Integration Foundation)

## 1. Scope
- Deliver a production-ready Express/Mongo API baseline for ExonScale automation products.
- Expose stable `v1` contracts for automation jobs and integration catalog surfaces.
- Preserve seamless compatibility with the existing Next.js operator frontend.

## 2. Service Topology
- Runtime: Node.js + Express (`apps/api`), deployable on Vercel Node runtime.
- Data layer: MongoDB via Mongoose, with connection reuse for serverless cold starts.
- API entry points:
  - `/healthz` for liveness and dependency health hints.
  - `/api/v1` capability descriptor.
  - `/api/v1/automation/jobs` for job read/write scaffolding.
  - `/api/v1/integrations/*` for provider and connection contract surfaces.

## 3. Contract & Validation Strategy
- Input validation via `zod` at route boundaries.
- Normalized error envelope with explicit `error`, `message`, and `requestId`.
- Request correlation IDs injected and echoed through response headers/body.
- Versioned API namespace (`/api/v1`) to isolate future breaking changes.

## 4. Reliability Baseline
- Centralized error middleware to avoid silent failures and inconsistent payloads.
- Explicit 404 behavior with request correlation for incident debugging.
- Health endpoint includes uptime and Mongo connection state signal.
- Database-write routes fail fast with typed `503` responses when Mongo is unavailable.
- Optional bearer token enforcement for `/api/v1/*` via `API_AUTH_TOKEN`.

## 5. Integration Foundation
- Provider catalog endpoint establishes the initial source-of-truth surface for automation connectors.
- Connection endpoint reserved for tenant-bound credentials and secret references.
- Job schema includes integration affinity (`integration`) and trigger strategy (`manual/schedule/event`) to support orchestration expansion.

## 6. Deployment Principles (Vercel)
- `api/index.ts` is the serverless entrypoint and connection gate.
- Runtime configuration via env vars (`MONGODB_URI`, `CORS_ORIGIN`, `PORT`, `NODE_ENV`, `API_AUTH_TOKEN`).
- Keep public-facing CORS allowlist explicit per environment.

## 7. Scaling Path
- Near-term: add auth middleware + tenant context propagation across all v1 routes.
- Mid-term: move integration connection secrets into managed secret store + vault abstraction.
- Long-term: split API into bounded contexts (automation, integrations, control-plane) with shared contract package.
