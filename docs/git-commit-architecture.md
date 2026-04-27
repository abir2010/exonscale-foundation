# EXO-12 Git and Commit Architecture

## Objectives
- Keep `main` always deployable.
- Enforce deterministic commit history with Conventional Commits.
- Catch regressions locally before CI via Git hooks.

## Branching Strategy
- `main`: protected release branch for production-ready code only.
- `feat/<ticket>-<slug>`: feature work.
- `fix/<ticket>-<slug>`: production bug fixes.
- `chore/<ticket>-<slug>`: maintenance and internal refactors.

Branch examples:
- `feat/exo-12-git-foundation`
- `fix/exo-17-auth-token-refresh`

## Commit Convention
Use Conventional Commits:
- `feat(scope): add workflow run filtering`
- `fix(api): validate outreach payload tenant context`
- `chore(repo): tighten workspace tooling`

Required types:
- `feat`
- `fix`
- `docs`
- `chore`
- `refactor`
- `test`
- `build`
- `ci`

Guidelines:
- Keep subject under 100 chars.
- Use imperative verbs (`add`, `fix`, `remove`).
- Reference ticket IDs in body/footer when relevant (example: `Refs: EXO-12`).

## Local Quality Gates
- `pre-commit`: runs `npm run lint` and `npm run typecheck`.
- `commit-msg`: validates message with `commitlint`.
- `pre-push`: runs `npm run test` and `npm run build`.

Install hooks once after clone:

```bash
npm install
```

## Pull Request Rules
- PR title follows Conventional Commit style.
- PR description links issue, summarizes risk, and states verification evidence.
- Do not merge red CI.
- Squash merge by default to keep history concise.

## Risk Tracking
- Hook bypass risk (`--no-verify`): mitigated by CI enforcing same checks.
- Slow local loops due to pre-push build/test: accepted for production safety; optimize test scope later if needed.
- Monorepo drift (app-specific standards diverge): mitigated by shared root scripts and centralized policy document.
