import { spawnSync } from "node:child_process";

function run(command, args, options = {}) {
  return spawnSync(command, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    ...options
  });
}

function fail(message, code = 1) {
  console.error(message);
  process.exit(code);
}

const repo = process.argv[2] || process.env.GITHUB_REPO;
const visibility = process.env.GITHUB_REPO_VISIBILITY || "private";

if (!repo) {
  fail("Usage: npm run repo:setup -- <owner/repo> (or set GITHUB_REPO)");
}

const ghExists = run("gh", ["--version"]);
if (ghExists.status !== 0) {
  fail("GitHub CLI (gh) is required: https://cli.github.com/");
}

const auth = run("gh", ["auth", "status"]);
if (auth.status !== 0) {
  fail("Run 'gh auth login' before running repo setup.");
}

const exists = run("gh", ["repo", "view", repo]);
if (exists.status === 0) {
  console.log(`Repo '${repo}' already exists. Linking local origin.`);
  const remoteUrl = `https://github.com/${repo}.git`;
  const hasOrigin = run("git", ["remote", "get-url", "origin"]);
  if (hasOrigin.status === 0) {
    const setUrl = run("git", ["remote", "set-url", "origin", remoteUrl], { stdio: "inherit" });
    if (setUrl.status !== 0) process.exit(setUrl.status ?? 1);
  } else {
    const addOrigin = run("git", ["remote", "add", "origin", remoteUrl], { stdio: "inherit" });
    if (addOrigin.status !== 0) process.exit(addOrigin.status ?? 1);
  }
} else {
  console.log(`Creating repo '${repo}' with visibility '${visibility}'.`);
  const create = run(
    "gh",
    ["repo", "create", repo, `--${visibility}`, "--source=.", "--remote=origin", "--push"],
    { stdio: "inherit" }
  );
  if (create.status !== 0) process.exit(create.status ?? 1);
}

const branchResult = run("git", ["symbolic-ref", "--quiet", "--short", "HEAD"]);
const branch = branchResult.stdout.trim();
if (branch) {
  const upstream = run("git", ["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]);
  if (upstream.status !== 0) {
    const setUpstream = run("git", ["push", "--set-upstream", "origin", branch], { stdio: "inherit" });
    if (setUpstream.status !== 0) process.exit(setUpstream.status ?? 1);
  }
}

console.log("GitHub repo connected and initial push complete.");
