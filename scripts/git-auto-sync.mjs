import { spawnSync } from "node:child_process";

function run(command, args, options = {}) {
  return spawnSync(command, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    ...options
  });
}

if (process.env.EXONSCALE_AUTO_PUSH !== "1") {
  process.exit(0);
}

const inside = run("git", ["rev-parse", "--is-inside-work-tree"]);
if (inside.status !== 0) {
  process.exit(0);
}

const branchResult = run("git", ["symbolic-ref", "--quiet", "--short", "HEAD"]);
const branch = branchResult.stdout.trim();
if (!branch) {
  process.exit(0);
}

const origin = run("git", ["remote", "get-url", "origin"]);
if (origin.status !== 0) {
  console.log("auto-sync: missing 'origin' remote; skipping push.");
  process.exit(0);
}

const upstreamResult = run("git", [
  "for-each-ref",
  "--format=%(upstream:short)",
  `refs/heads/${branch}`
]);
const upstream = upstreamResult.stdout.trim();

if (!upstream) {
  console.log(`auto-sync: setting upstream for '${branch}'.`);
  const setUpstream = run("git", ["push", "--set-upstream", "origin", branch], {
    stdio: "inherit"
  });
  process.exit(setUpstream.status ?? 1);
}

const counts = run("git", ["rev-list", "--left-right", "--count", `${upstream}...HEAD`]);
if (counts.status !== 0) {
  console.error(counts.stderr.trim());
  process.exit(counts.status ?? 1);
}

const [behindRaw, aheadRaw] = counts.stdout.trim().split(/\s+/);
const behind = Number(behindRaw ?? "0");
const ahead = Number(aheadRaw ?? "0");

if (ahead === 0) {
  process.exit(0);
}

if (behind !== 0) {
  console.log("auto-sync: local branch is behind upstream; skipping push.");
  process.exit(0);
}

console.log(`auto-sync: pushing '${branch}' to origin.`);
const push = run("git", ["push", "origin", branch], { stdio: "inherit" });
process.exit(push.status ?? 1);
