// Prepare a standalone dist/ that runs without node_modules.
//
// The server bundle (esbuild, no --packages=external) inlines every JS
// dependency. The one exception is data files read from disk at runtime:
// nigeria-inec-geo loads JSON from <package>/data via __dirname, which in
// the bundle resolves to dist/. NSOS only uses states() and lgas(), so copy
// just the small JSON files those (and manifest/aliases lookups) need —
// not the 15 MB polling-units CSV or 1.7 MB wards.json, which are only
// read lazily by functions NSOS never calls.
//
// When NSOS_PRUNE_NODE_MODULES=1 (set in the Enzonic Deploy build command),
// node_modules is deleted after bundling so the deployment packer does not
// upload ~50k dependency files / >1 GB and time out on upload. Local and
// Vercel builds leave node_modules untouched.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const geoData = path.join(root, "node_modules", "nigeria-inec-geo", "data");
const distData = path.join(root, "dist", "data");

mkdirSync(distData, { recursive: true });
for (const file of ["states.json", "lgas.json", "aliases.json", "manifest.json"]) {
  cpSync(path.join(geoData, file), path.join(distData, file));
}
console.log("Copied nigeria-inec-geo runtime data to dist/data");

const shouldPrune =
  process.env.NSOS_PRUNE_NODE_MODULES === "1" ||
  Object.keys(process.env).some(key => key.startsWith("ENZONIC"));

if (shouldPrune) {
  rmSync(path.join(root, "node_modules"), { recursive: true, force: true });
  console.log("Pruned node_modules for standalone deployment pack");
}
