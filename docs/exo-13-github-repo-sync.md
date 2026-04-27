# EXO-13 GitHub Repository + Continuous Code Sync

## Objective
Create a repeatable, production-safe mechanism to:
- create/link the GitHub repository for this codebase
- keep committed changes pushed to GitHub with minimal operator overhead

## Implemented
- `scripts/setup-github-repo.mjs`
  - creates a repo via `gh repo create` when missing
  - links or updates `origin` remote
  - pushes current branch and sets upstream
- `scripts/git-auto-sync.mjs`
  - runs post-commit and pushes the current branch when ahead
  - guarded by `EXONSCALE_AUTO_PUSH=1` (explicit opt-in)
  - prevents unsafe behavior by skipping on detached HEAD, missing origin, or branch divergence
- `.husky/post-commit`
  - calls `scripts/git-auto-sync.mjs` automatically after each commit

## Operating Procedure
1. Install dependencies and hooks:
```bash
npm install
```
2. Authenticate GitHub CLI:
```bash
gh auth login
```
3. Create or connect repo:
```bash
npm run repo:setup -- exonscale/<repo-name>
```
4. Enable auto-push in your shell/session:
```bash
EXONSCALE_AUTO_PUSH=1
```
5. Commit normally. Post-commit hook will push when safe.

## Risks and Controls
- Accidental push from local machine:
  - controlled by opt-in env var (`EXONSCALE_AUTO_PUSH=1`)
- Remote rewrite/divergence:
  - script skips auto-push when local branch is behind upstream
- Missing auth/tools:
  - setup script hard-fails with clear guidance if `gh` or auth is missing
