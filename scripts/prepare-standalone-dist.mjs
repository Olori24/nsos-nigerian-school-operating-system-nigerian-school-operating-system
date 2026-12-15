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
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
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

// Committed Drizzle migrations, read at startup by the gated staging
// migration runner (NSOS_RUN_MIGRATIONS=1) from dist/drizzle. Only the
// .sql files — snapshots/journal are build-time metadata.
const drizzleSrc = path.join(root, "drizzle");
const drizzleDest = path.join(root, "dist", "drizzle");
mkdirSync(drizzleDest, { recursive: true });
const migrationFiles = readdirSync(drizzleSrc).filter(name => name.endsWith(".sql"));
for (const file of migrationFiles) {
  cpSync(path.join(drizzleSrc, file), path.join(drizzleDest, file));
}
console.log(`Copied ${migrationFiles.length} migration files to dist/drizzle`);

const shouldPrune =
  process.env.NSOS_PRUNE_NODE_MODULES === "1" ||
  Object.keys(process.env).some(key => key.startsWith("ENZONIC"));

if (shouldPrune) {
  rmSync(path.join(root, "node_modules"), { recursive: true, force: true });
  console.log("Pruned node_modules for standalone deployment pack");
}
