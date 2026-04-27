# EXO-3 Delivery Plan (Frontend Foundation)

## Phase 0: Implemented Baseline
- Next.js route shell and responsive operator layout.
- Typed API client with timeout and error normalization.
- Explicit loading/error/not-found states.
- Environment contract and Vercel-ready config defaults.
- Auth enforcement middleware seam for protected routes.

## Phase 1: Production Integration
- Replace cookie-presence checks with IdP-backed session validation.
- Tenant context propagation across server components.
- API contract stabilization for job/run entities.

## Phase 2: Reliability & Observability
- Frontend synthetic checks on critical routes.
- Error telemetry pipeline integration.
- Core web-vitals and performance budgets.

## Phase 3: Product Expansion
- Workflow composer views and run diagnostics surface.
- Shared design system extraction for consistent product UI.
- Feature-flag framework for staged rollouts.

## Working Agreements
- Trunk-based development with short-lived branches.
- Every frontend feature ships with error-state handling.
- API contract changes require frontend integration notes in PR.
