import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// CEO fonts rule (21 Dec 2026): self-host fonts, never load the Google
// Fonts CDN, so visitor IPs do not go to Google. Fail the build if a
// Google Fonts host returns to source or build output.
const banned = ["fonts." + "google" + "apis.com", "fonts." + "g" + "static.com"];
const roots = ["client", "server", "shared", "template.json", "dist/public"];
const skipDirs = new Set(["node_modules", ".git"]);
const textExt = /\.(html|css|js|mjs|ts|tsx|json|webmanifest)$/;

const offenders = [];
function scan(path) {
  if (!existsSync(path)) return;
  const stat = statSync(path);
  if (stat.isDirectory()) {
    for (const entry of readdirSync(path)) {
      if (!skipDirs.has(entry)) scan(join(path, entry));
    }
    return;
  }
  if (!textExt.test(path)) return;
  const content = readFileSync(path, "utf8");
  for (const host of banned) {
    if (content.includes(host)) offenders.push(`${path} (${host})`);
  }
}

for (const root of roots) scan(root);

if (offenders.length > 0) {
  throw new Error(
    "Google Fonts CDN reference found; fonts must be self-hosted:\n" +
      offenders.join("\n")
  );
}

console.log("Google Fonts guard passed: no Google Fonts CDN references.");

// Guard verified in CI.
