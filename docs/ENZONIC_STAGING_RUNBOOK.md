# Enzonic staging runbook for NSOS

Grant context (confirmed by Enzonic email, 2026-12-03): Business plan until
2027-11-29 plus $500 Cloud credit in a separate Cloud balance covering
Deploy/Databases/CI/Rapidfile storage — not VPS hosting. The main billing
balance showing $0.00 is expected.

This runbook is staging/preview only. It does not authorise a production
merge, production deploy, DNS change, production env/DB change, or use of
real school data.

## 1. Create isolated staging resources (Enzonic console login required)

1. Sign in at https://deploy.enzonic.com/ and confirm the Business plan.
2. Databases console: create MySQL 8.4 LTS named `nsos-staging` (US region).
   Save the connection string in a password manager; never paste it in chat
   or commit it.
3. Rapidfile dashboard (linked from https://api.rapidfile.cc/docs): create a
   dedicated app `nsos-staging`, copy the secret key shown once into a
   password manager as the staging `RAPIDFILE_SECRET_KEY`. Confirm Business
   Rapidfile limits are shown; if Free limits show, stop and ask Enzonic to
   fix plan linkage.
4. Deploy console: create a separate staging project connected to this repo
   through the Enzonic GitHub App, production branch =
   `migration/rapidfile-storage-adapter` for staging purposes (separate
   project, so staging env vars cannot leak into a production project).
   The app is a stateless Node service: build
   `NSOS_PRUNE_NODE_MODULES=1 corepack pnpm run build`, start
   `pnpm start`, binds `PORT`, health check `GET /healthz`. The build
   bundles all server dependencies into `dist/` (standalone, no
   `node_modules` needed at runtime); the prune flag deletes
   `node_modules` after bundling so the deployment pack stays small
   (~676 files / 33 MB instead of >110k files / >1.3 GB, which timed
   out the upload step).

## 2. Staging environment variables (names only)

Required: `NODE_ENV=production`, `PORT` (as injected by Deploy),
`JWT_SECRET` (fresh staging-only value, at least 32 chars),
`DATABASE_URL` (staging MySQL), `OWNER_OPEN_ID`,
`RAPIDFILE_SECRET_KEY` (staging app key), `NSOS_PRUNE_NODE_MODULES=1`
(build only). Legacy OAuth/Forge vars (`VITE_APP_ID`, `OAUTH_SERVER_URL`,
`VITE_OAUTH_PORTAL_URL`, `BUILT_IN_FORGE_API_URL`,
`BUILT_IN_FORGE_API_KEY`) are optional and only needed while legacy
objects must remain readable. Never use `VITE_` prefixes for secrets.

Staging database setup flags (set all three on the Enzonic staging
project, then redeploy):

- `NSOS_STAGING_DIAGNOSTIC=1` — enables `GET /healthz/db` (rate-limited,
  safe error codes only; also enabled automatically on Vercel previews) and
  `GET /healthz/rapidfile` (staging-only Rapidfile smoke check, section 4;
  not auto-enabled on previews).
- `NSOS_RUN_MIGRATIONS=1` — at server startup, before listen, applies
  committed `drizzle/*.sql` migrations in order, tracked per file and
  per statement in `__nsos_migrations` /
  `__nsos_migration_statements` (filename + SHA-256). Idempotent and
  resumable after a partial failure; a hash mismatch aborts startup.
  Migration files ship in the standalone bundle under `dist/drizzle`.
- `NSOS_SEED_STAGING=1` — idempotently upserts the clearly synthetic
  staging tenant: owner `OWNER_OPEN_ID` (default `nsos-staging-owner`),
  school `NSOSSTAGING` ("NSOS Synthetic Staging School", example.invalid
  addresses), owner membership, and a published website bound to
  `NSOS_STAGING_DOMAIN` (default `nsosstaging.enzonic.dev`) with
  admissions disabled. No real school/student/parent data.

None of these run unless the flag is exactly `1`; do not set them on a
production project.

## 3. Database

With the three flags above set, redeploy the staging project: startup
applies the committed migrations and seed before listening, and aborts
loudly if either fails (check the deployment log for
"NSOS staging migrations complete" / "NSOS staging seed ready"). Never run
`drizzle-kit generate` against staging. Verify `/healthz` (200) and
`/healthz/db` (200 `{"status":"ok","database":"reachable"}`), load the
synthetic school homepage, then sign in as the synthetic school owner
and open the School Operator workspace. If it fails, the tenant-safe diagnostics on this branch log the
operation label, safe error code/category and runtime-config status without
tenant data or secrets — capture that log line for the root-cause fix.

## 4. Rapidfile validation

From a trusted terminal with the staging key in the environment:

```sh
RAPIDFILE_SECRET_KEY=... node scripts/rapidfile-staging-smoke-test.mjs
```

Expected: private upload with `url: null`, signed download returns the same
bytes, test file deleted, "Rapidfile staging smoke test passed."

Then validate through the NSOS app itself (no key leaves Enzonic): with
`NSOS_STAGING_DIAGNOSTIC=1` and the staging `RAPIDFILE_SECRET_KEY` set on the
staging project, redeploy and run:

```sh
curl -sS https://nsosstaging.enzonic.dev/healthz/rapidfile
```

Expected: HTTP 200 with `"status":"ok"`, every `checks` entry true
(configured, uploaded, privateAcl, noPublicUrl, signedDownloadMatches,
deleted) and every `accessChecks` entry true (selected published media
anonymous-allowed; unselected media, cross-tenant, wrong-role and inactive
memberships denied). The endpoint is rate-limited (6 per 10 minutes plus a
30-second cooldown), takes no input, uploads one tiny fixed synthetic private
file through the NSOS storage adapter under a non-existent synthetic school,
verifies the signed-download bytes/hash server-side (signed URL never appears
in the response or logs; download host allowlisted to `*.rapidfile.cc` with
timeout/size caps), then deletes the test object. Without
`NSOS_STAGING_DIAGNOSTIC=1` it returns 404. Never set the flag on production.

Still repeat the full user journeys through NSOS staging with two synthetic
tenants and multiple roles before any production decision: private
admission/document upload + download, selected published logo/hero visible
anonymously, unselected media and cross-tenant reads 404.

## 5. Remaining gates before any production decision

- PR #98 (standalone auth) merged first; PR #104 then retargeted to `main`.
- Legacy Manus Forge inventory/export obtained, objects imported to
  Rapidfile with original keys as `customId`, counts/bytes/hashes reconciled.
- Backup-restore and rollback rehearsal, hosted observability/alerts,
  role-based E2E smoke journeys, staged load test.
- Separate explicit approval for production deploy, DNS and sender changes.

## 6. Backup / restore

See `docs/BACKUP_RESTORE.md` for the full runbook: gated
`scripts/backup-db.sh` / `scripts/restore-db.sh` (`pnpm db:backup` /
`pnpm db:restore`, invoked via `bash` because snapshot push does not
preserve the executable bit), schedule/retention/encryption, staging
rollback procedure, and 2026-12-15 local rehearsal evidence. Backing up or
restoring any non-local host (including this staging database) requires the
explicit `NSOS_BACKUP_ALLOW_PRODUCTION=1` /
`NSOS_RESTORE_ALLOW_PRODUCTION=1` + exact-name `NSOS_RESTORE_CONFIRM`
gates, and still needs separate approval before touching staging.
