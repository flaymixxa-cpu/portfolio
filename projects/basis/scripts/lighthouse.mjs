import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const base = process.env.BASIS_TEST_URL || "http://127.0.0.1:4321";
const cli = fileURLToPath(
  new URL("../node_modules/lighthouse/cli/index.js", import.meta.url),
);
const dir = "artifacts/lighthouse";
mkdirSync(dir, { recursive: true });

for (const [name, route, preset] of [
  ["home-mobile", "/", ""],
  ["home-desktop", "/", "desktop"],
  ["calculator-mobile", "/calculator/", ""],
  ["projects-mobile", "/projects/", ""],
  ["project-mobile", "/projects/courtyard/", ""],
  ["journal-mobile", "/journal/", ""],
  ["article-mobile", "/journal/choosing-a-site/", ""],
  ["faq-mobile", "/faq/", ""],
]) {
  const destination = `${dir}/${name}.json`;
  const run = spawnSync(
    process.execPath,
    [
      cli,
      new URL(route, base).href,
      "--quiet",
      "--output=json",
      `--output-path=${destination}`,
      "--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage",
      ...(preset ? [`--preset=${preset}`] : []),
    ],
    {
      env: {
        ...process.env,
        CHROME_PATH: process.env.CHROME_PATH || "/usr/bin/chromium",
      },
      stdio: "inherit",
    },
  );

  if (run.status !== 0) process.exit(run.status || 1);
  const report = JSON.parse(readFileSync(destination, "utf8"));
  const categories = Object.fromEntries(
    Object.entries(report.categories).map(([id, value]) => [
      id,
      Math.round(value.score * 100),
    ]),
  );
  const metrics = Object.fromEntries(
    [
      "largest-contentful-paint",
      "cumulative-layout-shift",
      "total-blocking-time",
    ].map((id) => [id, report.audits[id].numericValue]),
  );
  process.stdout.write(`${name} ${JSON.stringify({ categories, metrics })}\n`);
}
