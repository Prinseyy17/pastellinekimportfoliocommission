// One-command deploy: `npm run deploy`
//
// 1. Type-checks and builds the site into dist/.
// 2. Publishes dist/ to the gh-pages branch (GitHub Pages serves that branch).
// 3. Pushes this folder's committed source to the in-development branch.
//
// Flags:  --site-only    skip step 3
//         --dry-run      build and prepare, but push nothing
//
// The site goes out as a single fresh commit each time, so the repo doesn't grow
// by the full image set on every deploy.

import { execFileSync, execSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = "https://github.com/Prinseyy17/pastellinekimportfoliocommission.git";
const SITE_URL = "https://prinseyy17.github.io/pastellinekimportfoliocommission/";
const PAGES_BRANCH = "gh-pages";
const SOURCE_BRANCH = "in-development";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const siteOnly = args.has("--site-only");

const project = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(project, "dist");

const step = (msg) => console.log(`\n\x1b[1;31m▸\x1b[0m ${msg}`);
const run = (cmd, argv, opts = {}) => execFileSync(cmd, argv, { stdio: "inherit", ...opts });
const git = (argv, opts = {}) => execFileSync("git", argv, { encoding: "utf8", ...opts }).trim();

function fail(msg) {
  console.error(`\n\x1b[31m✗ ${msg}\x1b[0m`);
  process.exit(1);
}

// ── Where does this folder sit in git? ─────────────────────────────────────
let repoRoot, prefix, dirty, head;
try {
  repoRoot = git(["rev-parse", "--show-toplevel"], { cwd: project });
  prefix = git(["rev-parse", "--show-prefix"], { cwd: project }).replace(/\/$/, "");
  // The raw full-size originals (Portfolio/) and builds (dist/) aren't source.
  dirty = execFileSync("git", ["status", "--porcelain", "--", ".", ":!Portfolio", ":!dist"], { cwd: project, encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  head = git(["rev-parse", "--short", "HEAD"], { cwd: project });
} catch {
  fail("This folder isn't inside a git repository.");
}

// ── 1. Build ───────────────────────────────────────────────────────────────
step("Building the site (type check + production build)");
try {
  execSync("npm run build", { cwd: project, stdio: "inherit" });
} catch {
  fail("The build failed, so nothing was published. Fix the errors above and run it again.");
}
if (!existsSync(join(dist, "index.html"))) fail("dist/index.html is missing after the build.");

// ── 2. Publish dist/ to gh-pages ───────────────────────────────────────────
step(`Publishing dist/ to the ${PAGES_BRANCH} branch`);
const stage = mkdtempSync(join(tmpdir(), "kleo-pages-"));
try {
  cpSync(dist, stage, { recursive: true });
  writeFileSync(join(stage, ".nojekyll"), ""); // serve files as-is, no Jekyll processing
  const g = (argv) => git(argv, { cwd: stage });
  g(["init", "-q", "-b", PAGES_BRANCH]);
  g(["config", "core.autocrlf", "false"]);
  g(["add", "-A"]);
  const label = dirty.length ? `${head} + uncommitted changes` : head;
  g(["commit", "-q", "-m", `Deploy portfolio site (built from ${label})`]);
  if (dryRun) {
    console.log(`  dry run: would force-push ${basename(stage)} to ${PAGES_BRANCH}`);
  } else {
    run("git", ["push", "--force", REPO, `${PAGES_BRANCH}:${PAGES_BRANCH}`], { cwd: stage });
  }
} catch (e) {
  fail(`Publishing failed: ${e.message}`);
} finally {
  rmSync(stage, { recursive: true, force: true });
}

// ── 3. Push committed source to in-development ─────────────────────────────
if (!siteOnly) {
  step(`Pushing committed source to ${SOURCE_BRANCH}`);
  if (dirty.length) {
    console.log("  Note: these changes aren't committed, so the live site has them but the source branch won't:");
    dirty.slice(0, 8).forEach((l) => console.log(`    ${l}`));
    if (dirty.length > 8) console.log(`    …and ${dirty.length - 8} more`);
  }
  try {
    // The portfolio lives in a sub-folder of a bigger repo; split out just its history.
    const split = prefix
      ? git(["subtree", "split", `--prefix=${prefix}`, "HEAD"], { cwd: repoRoot, stdio: ["ignore", "pipe", "ignore"] })
      : git(["rev-parse", "HEAD"], { cwd: repoRoot });
    if (dryRun) console.log(`  dry run: would push ${split.slice(0, 7)} to ${SOURCE_BRANCH}`);
    else run("git", ["push", REPO, `${split}:refs/heads/${SOURCE_BRANCH}`], { cwd: repoRoot });
  } catch (e) {
    console.error(`  Source push failed (the site is already live): ${e.message}`);
  }
}

// ── Done ───────────────────────────────────────────────────────────────────
console.log(
  dryRun
    ? "\n\x1b[32m✓ Dry run finished: nothing was pushed.\x1b[0m"
    : `\n\x1b[32m✓ Deployed.\x1b[0m GitHub Pages usually updates within a minute:\n  ${SITE_URL}`,
);
