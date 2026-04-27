# ExonScale Frontend Foundation (EXO-3)

Production-ready frontend baseline for ExonScale automation products using Next.js App Router, wired to the existing MERN backend and aligned for Vercel deployment.

## Stack
- `apps/web`: Next.js (App Router, TypeScript)
- `apps/api`: Express + Mongoose + TypeScript
- MongoDB Atlas (or compatible MongoDB)
- CI: GitHub Actions (`lint`, `typecheck`, `test`, `build`)

## Quick Start
1. Install dependencies:
```bash
npm install
```
2. Configure env files:
- Copy `apps/web/.env.example` -> `apps/web/.env.local`
- Copy `apps/api/.env.example` -> `apps/api/.env`
3. Run locally:
```bash
npm run dev
```

## Workspace Scripts
- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run typecheck`
- `npm run test`

## Deployment Model
- Deploy `apps/web` as a Vercel Next.js project.
- Deploy `apps/api` as a Vercel Node project (serverless function entry in `api/index.ts`).
- Configure `NEXT_PUBLIC_API_BASE_URL` in `apps/web` to point at the API project URL.
- Set `NEXT_PUBLIC_APP_ENV` and `NEXT_PUBLIC_API_TIMEOUT_MS` per environment.

## Architecture and Delivery Docs
- `docs/architecture-blueprint.md`
- `docs/delivery-plan.md`
- `docs/risk-register.md`
- `docs/git-commit-architecture.md`
- `docs/exo-4-architecture-blueprint.md`
- `docs/exo-4-delivery-plan.md`
- `docs/exo-4-risk-register.md`
