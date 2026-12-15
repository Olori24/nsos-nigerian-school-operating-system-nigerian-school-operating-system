# NSOS backup / restore runbook

Status: scripts rehearsed locally 2026-12-15 against a throwaway MariaDB
instance (evidence in §9), on top of the earlier full-schema rehearsal the
same day. **Not** rehearsed against Enzonic staging, and nothing here
authorises touching the Enzonic staging database, merging, production, or
DNS. Staging context: Enzonic MySQL 8.4 `nsos-staging`, synthetic school
`NSOSSTAGING`, app health at `GET /healthz` and (staging-flagged)
`GET /healthz/db`. See also `docs/ENZONIC_STAGING_RUNBOOK.md`.

Scripts: `scripts/backup-db.sh`, `scripts/restore-db.sh`
(`pnpm db:backup` / `pnpm db:restore`). Invoke them via `bash scripts/…`
or the pnpm entries — the snapshot-push path used for PR #104 does not
preserve the executable bit, so `./scripts/backup-db.sh` may fail with
"Permission denied" on a fresh checkout (`chmod +x scripts/*.sh` fixes it
locally). Both scripts use `set -euo pipefail` and `umask 077`, never print
`DATABASE_URL` or the password, and pass the password via `MYSQL_PWD`
(never argv). Credentials come from `DATABASE_URL` (the app variable) or
from `NSOS_MY_CNF`, a mode-600 MySQL defaults file. Never commit dumps —
`backups/` and `*.sql.gz*` are gitignored.

## 1. What a backup must cover (and what mysqldump does not)

| Layer | Covered by DB dump? | Separate action |
|---|---|---|
| MySQL schema + rows (all tenants, `__nsos_migrations` tracking) | ✅ | — |
| Rapidfile objects (uploaded files/media) | ❌ | Provider backup/versioning or periodic object export + key/hash manifest; DB rows only hold references. A DB-only restore can resurrect rows pointing at deleted objects, and vice versa. |
| Env vars / secrets (`DATABASE_URL`, `JWT_SECRET`, `RAPIDFILE_SECRET_KEY`, …) | ❌ | Password manager; never in Git or in the backup archive. Rotating `JWT_SECRET` invalidates sessions; losing encryption keys for stored provider credentials makes those columns unrecoverable even with a perfect DB restore. |
| Deployment code | ❌ | Git commit SHA recorded in the backup manifest; restore is only valid paired with a compatible code version. |
| Enzonic project settings (build/start commands, flags) | ❌ | Recorded in `docs/ENZONIC_STAGING_RUNBOOK.md`; keep that current. |

## 2. Taking a backup

```sh
# Local / throwaway database: no extra flags.
DATABASE_URL='mysql://user:pass@127.0.0.1:3306/nsos' bash scripts/backup-db.sh
# Any non-local host (including Enzonic staging) is gated on purpose:
DATABASE_URL='mysql://…' NSOS_BACKUP_ALLOW_PRODUCTION=1 bash scripts/backup-db.sh [outdir]
```

The script dumps with `--single-transaction --quick --routines --triggers
--events --hex-blob --default-character-set=utf8mb4`, branching on client
flavour: Oracle MySQL adds `--set-gtid-purged=OFF --column-statistics=0
--no-tablespaces`; MariaDB (`mariadb-dump` rejects those flags) adds
`--skip-lock-tables`. It writes timestamped, mode-600
`nsos-<db>-<UTC stamp>.sql.gz` plus `.sha256` (basename-only, portable) and
`.manifest.txt` (timestamp, source DB/host, server version, git SHA, table
count, bytes, SHA-256) into `./backups` (or the argument / `NSOS_BACKUP_DIR`).

Gates and guards:

- Non-local / production-looking host (not `localhost`/`127.0.0.1`/`::1`/
  `*.local`/`host.docker.internal`, host or DB name containing
  `prod`/`live`, or unknown host via `NSOS_MY_CNF`) → refused unless
  `NSOS_BACKUP_ALLOW_PRODUCTION=1`.
- `NSOS_BACKUP_DB` overrides the database named in `DATABASE_URL`;
  `NSOS_BACKUP_DRY_RUN=1` evaluates gates and prints the plan without
  connecting or writing; `NSOS_DB_SSL_MODE=DISABLED|PREFERRED|REQUIRED|
  VERIFY_CA|VERIFY_IDENTITY` adds matching TLS flags per client flavour.
- `pipefail` + `gzip -t` + non-zero `CREATE TABLE` count + non-empty size:
  a failed/empty dump aborts and the partial file is deleted. (The classic
  silent failure — gzip succeeding on an empty stream — was reproduced in
  the 2026-12-15 rehearsal; that is why these checks exist.)
- Existing output files are never overwritten.

Rules that still apply to the operator:

- `--single-transaction` is only consistent for InnoDB (all 108 rehearsal
  tables were InnoDB; re-check after schema changes — see §4). Any MyISAM
  table needs `--lock-tables` (downtime) or conversion.
- Use a dedicated read-only backup user (`SELECT, SHOW VIEW, TRIGGER,
  EVENT`), not the app user and not root.
- Dumps carry `DEFINER=\`user\`@\`host\`` for routines/triggers/events;
  restoring under a different account can fail or create broken objects.
  Restore as an admin, create the definer account first, or strip/normalise
  `DEFINER` clauses deliberately and re-verify objects afterwards.
- Charset/collation: dump is `utf8mb4`, but MySQL 8.4's
  `utf8mb4_0900_ai_ci` is **not understood by MariaDB**. A dump from
  Enzonic MySQL 8.4 must be restored to MySQL 8.x (or the collation
  rewritten, accepting changed sort/compare semantics).

## 3. Restoring (into a fresh, empty database — always)

Never restore over a live database as step one. Provision a **new**
database, restore there, verify (§4), then cut over by repointing
`DATABASE_URL`.

```sh
DATABASE_URL='mysql://user:pass@host:3306/anything' \
NSOS_RESTORE_DB=nsos_restore_20261215 \
NSOS_RESTORE_CONFIRM=nsos_restore_20261215 \
  bash scripts/restore-db.sh backups/nsos-<db>-<stamp>.sql.gz
# Non-local host: add NSOS_RESTORE_ALLOW_PRODUCTION=1
```

Gates (all must pass):

- `NSOS_RESTORE_CONFIRM` must exactly equal the target database name
  (`NSOS_RESTORE_DB`, or the DB in `DATABASE_URL` if unset).
- Non-local / production-looking host → refused unless
  `NSOS_RESTORE_ALLOW_PRODUCTION=1`.
- Target already containing tables → refused unless
  `NSOS_RESTORE_ALLOW_NONEMPTY=1`. Overwriting leaves stale extra tables
  behind; a fresh database is always preferred.
- `<dump>.sha256` must exist and verify, unless
  `NSOS_RESTORE_ALLOW_NO_CHECKSUM=1`; `gzip -t` and a non-zero
  `CREATE TABLE` count are checked before the server is touched.
- `NSOS_RESTORE_DRY_RUN=1` evaluates the local gates + checksum and prints
  the plan without connecting (non-empty check skipped there).

After restore, before serving traffic: run §4, decide migration state
deliberately (§6 flag matrix), and point a staging/preview deployment at
the restored DB first — check `/healthz`, `/healthz/db`, synthetic-school
homepage, owner sign-in, tenant-isolation spot-checks, and one private-file
download (Rapidfile reference integrity) before any cutover.

## 4. Verification queries

```sql
SELECT COUNT(*) AS tables FROM information_schema.TABLES
 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE';
SELECT ENGINE, COUNT(*) FROM information_schema.TABLES
 WHERE TABLE_SCHEMA = DATABASE() GROUP BY ENGINE;
SELECT (SELECT COUNT(*) FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA = DATABASE()) AS routines,
       (SELECT COUNT(*) FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = DATABASE()) AS triggers_,
       (SELECT COUNT(*) FROM information_schema.EVENTS   WHERE EVENT_SCHEMA   = DATABASE()) AS events;
-- key-table row counts: compare against the backup manifest, not memory
SELECT (SELECT COUNT(*) FROM users) AS users,
       (SELECT COUNT(*) FROM schools) AS schools,
       (SELECT COUNT(*) FROM schoolMemberships) AS memberships,
       (SELECT COUNT(*) FROM schoolWebsites) AS websites;
SELECT shortCode, name FROM schools WHERE shortCode = 'NSOSSTAGING';
SELECT customDomain, published, admissionsEnabled FROM schoolWebsites
 WHERE schoolId = (SELECT id FROM schools WHERE shortCode = 'NSOSSTAGING');
SELECT COUNT(*) FROM __nsos_migrations;  -- absent in a raw drizzle-files-only restore; record that
SELECT 1;  -- same check /healthz/db performs
```

Note: the rehearsal schema had **0 foreign-key constraints** (108 tables,
483 indexes, 1,245 columns), so referential integrity is
application-enforced. A restore can be perfectly "successful" while rows
reference missing parents — verification must include application-level
spot-checks (tenant reads, membership joins), not just table counts.

## 5. Schedule, retention, encryption, storage

- **Schedule:** daily automated dump (off-peak, Africa/Lagos night) plus a
  mandatory manual dump immediately before every migration-bearing deploy
  and before any staging/production data surgery. If Enzonic offers managed
  automated backups/PITR for `nsos-staging`, enable them *in addition* —
  provider backups share fate with the provider account; the logical dump
  stored elsewhere is the exit path. (Provider capability not yet verified;
  check the Enzonic console/docs and record the answer here.)
- **Retention (starting point):** 7 daily, 4 weekly, 6 monthly;
  pre-migration dumps kept until the release is proven plus 30 days.
- **Encryption:** encrypt before the dump leaves the machine — `age`
  preferred, or `gpg --symmetric --cipher-algo AES256`. The decryption key
  must not live only on the same machine/account as the backups.
- **Storage:** 3-2-1 — at least two copies, one off-provider (different
  account/provider than Enzonic), one offline or immutable/versioned.
  Never store backups in the Git repo.
- **Manifest per backup:** the script's `.manifest.txt` + `.sha256` cover
  filename, UTC timestamp, source DB/host, server version, git SHA, table
  count, bytes, and SHA-256; add key-table row counts and who/what took it
  when filing the backup. Verify the checksum on every restore (the script
  does) and on a monthly sample.

## 6. Rollback procedure — Enzonic staging

Code rollback and DB rollback are separate levers; prefer the least
destructive lever that fixes the problem.

**A. Bad deploy, DB untouched (most common):** roll back / promote the
previous known-good deployment in Enzonic (or redeploy the previous commit
SHA on the staging branch); verify `/healthz`, `/healthz/db`, synthetic
homepage. No DB action.

**B. Bad migration / corrupted staging data:**

1. Freeze mutations: `NSOS_RUN_MIGRATIONS=0`, `NSOS_SEED_STAGING=0`
   (anything other than exactly `1` disables them).
   `NSOS_STAGING_DIAGNOSTIC=1` may stay on (read-only diagnostics).
2. Dump the *current* (bad) state first, labelled `pre-rollback`, for
   forensics: `NSOS_BACKUP_ALLOW_PRODUCTION=1 bash scripts/backup-db.sh`.
3. Restore the chosen backup into a **new** database (§3), verify (§4).
4. Repoint the staging project's `DATABASE_URL` to the restored database
   (value via password manager/console only); redeploy the code version
   matching the backup manifest's git SHA.
5. Flag matrix before that redeploy: restored schema == code migrations →
   migration flag stays off; restored DB behind code →
   `NSOS_RUN_MIGRATIONS=1` for one deploy, confirm "NSOS staging
   migrations complete" in logs, then back to `0`;
   `NSOS_SEED_STAGING=1` only if the synthetic tenant is missing.
6. Verify `/healthz` (200), `/healthz/db` (200 `reachable`),
   `/healthz/rapidfile` (200, all checks true), synthetic homepage, owner
   sign-in, one cross-tenant denial spot-check.
7. Only after verification: retire the bad database (separate explicit
   decision) and write up what happened with timestamps.

**C. Rapidfile objects lost/corrupt, DB fine:** restore objects from the
object backup/manifest (§1); do not roll back the DB for an object-layer
problem. Reconcile counts/bytes/hashes against DB references.

## 7. RPO / RTO — current honest numbers

- **RPO:** with daily dumps only, up to 24 h of data loss (the
  pre-migration dump bounds release-related loss to ~0). Anything better
  needs binlog PITR or provider continuous backup — unverified on Enzonic;
  do not promise schools better than 24 h until that is proven.
- **RTO:** rehearsal restored 108 near-empty tables in ~21 s locally; that
  says almost nothing about a production-sized restore (data volume, index
  rebuild, download/decrypt). Budget 30–60 min for a human-in-the-loop
  staging rollback until a timed drill says otherwise.

## 8. Restore drill cadence

- **Monthly:** restore the latest backup into a throwaway database
  (MySQL 8.4 to match Enzonic), run §4, record duration + anomalies,
  delete the throwaway. A backup that has never been restored is a
  hypothesis.
- **Before every migration-bearing release:** confirm a fresh
  pre-migration dump exists and its checksum verifies.
- **Quarterly:** full staging rollback drill (§6B) including env-flag
  handling and Rapidfile reference checks, timed end-to-end. Record each
  drill — it also feeds the Enzonic grant proof-of-progress cadence.

## 9. Rehearsal evidence — 2026-12-15 (local, throwaway)

**Enzonic staging was not contacted in either rehearsal.**

Full-schema rehearsal (commands, pre-scripts): MariaDB 10.11.14 throwaway
instance, all 69 `drizzle/*.sql` migrations applied, staging seed SQL
replicated, probe table/procedure/trigger/event added. Dump 16,340 bytes
gzip, 108 `CREATE TABLE`, SHA-256 verified, openssl AES-256 round-trip
identical; restore into fresh DB in ~21 s; restored counts matched source
(tables=108, routines/triggers/events=1 each, users/schools/memberships/
websites=1, `NSOSSTAGING` present); non-empty-target gate refused without
exact-name confirmation. A deliberate first run with Oracle MySQL flags
against `mariadb-dump` failed (exit 7, empty 20-byte gzip, pipeline still
"succeeded") — the origin of the pipefail/empty-dump guards in §2.

Script rehearsal (this branch, `scripts/backup-db.sh` +
`scripts/restore-db.sh`, shellcheck 0.9.0 clean, `bash -n` clean):
throwaway MariaDB 10.11.14 in `/tmp` (port 33307), synthetic
`schools`/`users`/`probe` tables (incl. utf8mb4 name and binary blob),
password containing `@ : % +` percent-encoded in `DATABASE_URL`.

- Backup of local DB: OK, 3 tables, 1,160 bytes gzip, mode-600 artifacts,
  `.sha256` verifies, manifest written with git SHA.
- Source then mutated (probe dropped, user deleted, school renamed);
  restore into fresh `nsos_restore_test` with exact
  `NSOS_RESTORE_CONFIRM`: OK, all rows/blob/utf8mb4 name verified identical
  to pre-mutation state, `NSOSSTAGING` row present.
- Gates all refused as designed (exit 1, no password in output):
  production-looking host backup without `NSOS_BACKUP_ALLOW_PRODUCTION=1`;
  restore with missing/wrong `NSOS_RESTORE_CONFIRM`; restore over
  non-empty target without `NSOS_RESTORE_ALLOW_NONEMPTY=1`; tampered
  `.sha256`; missing `.sha256`; production-looking restore host without
  `NSOS_RESTORE_ALLOW_PRODUCTION=1`; invalid database name; unknown-host
  `NSOS_MY_CNF` backup without the allow flag. Dry-run plans printed with
  the flags set; `NSOS_MY_CNF` backup and `ALLOW_NONEMPTY` overwrite
  succeeded when explicitly allowed.

Caveats: MariaDB 10.11 ≠ MySQL 8.4 (collation, dump flags, `DEFINER`,
sandbox-mode headers differ) — the production-path rehearsal must be redone
MySQL 8.4 → MySQL 8.4 before relying on this for Enzonic staging. The app
was not booted against a restored DB in either rehearsal; `/healthz` +
`/healthz/db` against a restored copy remain unverified. Rapidfile object
restore was not rehearsed. `pnpm` was not on PATH in the rehearsal VM, so
the `db:backup`/`db:restore` entries were verified as JSON + by invoking
the same `bash scripts/…` commands directly.
