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
`VITE_APP_ID`, `JWT_SECRET` (fresh staging-only value, at least 32 chars),
`DATABASE_URL` (staging MySQL), `OAUTH_SERVER_URL`, `VITE_OAUTH_PORTAL_URL`,
`OWNER_OPEN_ID`, `RAPIDFILE_SECRET_KEY` (staging app key).
Keep legacy `BUILT_IN_FORGE_API_URL` / `BUILT_IN_FORGE_API_KEY` only while
legacy objects must remain readable. Never use `VITE_` prefixes for secrets.

## 3. Database

Apply committed Drizzle migrations to the staging database only (never run
`drizzle-kit generate` against staging). Verify `/healthz` and `/healthz/db`,
then sign in as a synthetic school owner and open the School Operator
workspace. If it fails, the tenant-safe diagnostics on this branch log the
operation label, safe error code/category and runtime-config status without
tenant data or secrets — capture that log line for the root-cause fix.

## 4. Rapidfile validation

From a trusted terminal with the staging key in the environment:

```sh
RAPIDFILE_SECRET_KEY=... node scripts/rapidfile-staging-smoke-test.mjs
```

Expected: private upload with `url: null`, signed download returns the same
bytes, test file deleted, "Rapidfile staging smoke test passed."

Then repeat through NSOS staging with two synthetic tenants and multiple
roles: private admission/document upload + download, selected published
logo/hero visible anonymously, unselected media and cross-tenant reads 404.

## 5. Remaining gates before any production decision

- PR #98 (standalone auth) merged first; PR #104 then retargeted to `main`.
- Legacy Manus Forge inventory/export obtained, objects imported to
  Rapidfile with original keys as `customId`, counts/bytes/hashes reconciled.
- Backup-restore and rollback rehearsal, hosted observability/alerts,
  role-based E2E smoke journeys, staged load test.
- Separate explicit approval for production deploy, DNS and sender changes.
