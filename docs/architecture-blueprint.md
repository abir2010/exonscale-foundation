# EXO-3 Architecture Blueprint (Frontend Foundation)

## 1. Scope
- Deliver a production-ready Next.js frontend baseline for ExonScale automation products.
- Keep clear integration seams with the existing Express/Mongo backend.

## 2. Frontend Architecture
- Next.js App Router in `apps/web`.
- Route structure: `/` (overview), `/operations`, `/settings`, `/login`.
- Shared layout shell with navigation, content container, and fallback UX (`loading`, `error`, `not-found`).

## 3. UI System Baseline
- Reusable presentational primitives (`AppShell`, `MetricCard`, `SectionCard`).
- Global design tokens and responsive layout strategy in `app/globals.css`.
- Typography loaded via `next/font` for deterministic rendering across environments.

## 4. API and Auth Integration Contract
- Typed API client in `apps/web/lib/api.ts`.
- Runtime environment validation in `apps/web/lib/env.ts`.
- Request timeout + normalized API failures via `ApiClientError`.
- Cache strategy for operator views: `cache: "no-store"` on control-plane reads.
- Middleware auth seam in `apps/web/middleware.ts`:
  - `off` mode: no enforcement.
  - `soft` mode: allow traffic and emit warning header when session cookie is absent.
  - `strict` mode: redirect protected routes to `/login` if `exonscale_session` is missing.

## 5. Deployment Principles (Vercel)
- Frontend deployed as independent Vercel project.
- Runtime variables: `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_APP_ENV`, `NEXT_PUBLIC_API_TIMEOUT_MS`, `EXONSCALE_AUTH_ENFORCEMENT`.
- Security headers configured centrally in `apps/web/next.config.js`.

## 6. Quality Gates
- Repository CI enforces lint, typecheck, tests, and build.
- Frontend code follows strict TypeScript and App Router server-first rendering.
- Error-path UX is explicit, not delegated to framework defaults.

## 7. Scaling Path
- Near-term: replace cookie-presence auth seam with IdP-backed session validation.
- Mid-term: adopt component-level telemetry and synthetic frontend checks.
- Long-term: split operator surfaces by bounded contexts with shared design system package.
