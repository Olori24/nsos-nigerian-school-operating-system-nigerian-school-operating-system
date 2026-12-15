#!/usr/bin/env bash
# NSOS logical database restore (gzip dump -> NEW database, verify after).
#
# Usage:
#   DATABASE_URL='mysql://user:pass@host:3306/anything' \
#   NSOS_RESTORE_DB=nsos_restore_20261215 \
#   NSOS_RESTORE_CONFIRM=nsos_restore_20261215 \
#     bash scripts/restore-db.sh backups/nsos-<db>-<stamp>.sql.gz
#   pnpm db:restore -- backups/nsos-<db>-<stamp>.sql.gz   # via package.json
#
# Invoke via `bash scripts/restore-db.sh` (or `chmod +x scripts/restore-db.sh`
# first): the snapshot-push path used for PR #104 does not preserve the
# executable bit, so do not rely on `./scripts/restore-db.sh` working.
#
# Target selection: NSOS_RESTORE_DB names the database to restore INTO on the
# server DATABASE_URL points at (preferred: a fresh, empty database; cut over
# by repointing DATABASE_URL only after verification). Without
# NSOS_RESTORE_DB, the database named in DATABASE_URL is the target.
# Credentials: DATABASE_URL (password via MYSQL_PWD, never argv, never
# printed) or NSOS_MY_CNF defaults file (mode 600) + NSOS_RESTORE_DB.
#
# Safety gates (all must pass; see docs/BACKUP_RESTORE.md):
#   * NSOS_RESTORE_CONFIRM must exactly equal the target database name.
#   * A non-local / production-looking host is REFUSED unless
#     NSOS_RESTORE_ALLOW_PRODUCTION=1.
#   * A target that already contains tables is REFUSED unless
#     NSOS_RESTORE_ALLOW_NONEMPTY=1 (overwriting leaves stale extra tables;
#     restoring into a fresh database is always preferred).
#   * <dump>.sha256 must exist and verify, unless
#     NSOS_RESTORE_ALLOW_NO_CHECKSUM=1.
#   * The dump must pass `gzip -t` and contain CREATE TABLE statements
#     before the server is touched.
#   * NSOS_RESTORE_DRY_RUN=1 evaluates the local gates + checksum and prints
#     the plan without connecting (so the non-empty check is skipped there).
#   * NSOS_DB_SSL_MODE=DISABLED|PREFERRED|REQUIRED|VERIFY_CA|VERIFY_IDENTITY
#     adds the matching TLS flags for the detected client flavor.
set -euo pipefail
umask 077

die() { printf 'restore-db: %s\n' "$*" >&2; exit 1; }

# --- shared connection parsing (keep in sync with scripts/backup-db.sh) ---
urldecode() {
  local s="$1"
  s="${s//\\/\\\\}"   # protect literal backslashes from printf %b
  s="${s//%/\\x}"     # %XX -> \xXX; '+' stays literal (correct for userinfo)
  printf '%b' "$s"
}

DB_HOST="" DB_PORT="3306" DB_USER="" DB_PASS="" DB_NAME="" HOST_KNOWN=0
parse_database_url() {
  local url="$1" rest authority path userinfo hostport
  case "$url" in
    mysql://*) rest="${url#mysql://}" ;;
    mariadb://*) rest="${url#mariadb://}" ;;
    *) die "DATABASE_URL must start with mysql:// (value not shown)" ;;
  esac
  authority="${rest%%/*}"
  path="${rest#*/}"
  [ "$path" != "$rest" ] || die "DATABASE_URL has no database name (value not shown)"
  DB_NAME="$(urldecode "${path%%\?*}")"
  case "$authority" in
    *@*) userinfo="${authority%@*}"; hostport="${authority##*@}" ;;
    *) userinfo=""; hostport="$authority" ;;
  esac
  case "$userinfo" in
    *:*) DB_USER="$(urldecode "${userinfo%%:*}")"; DB_PASS="$(urldecode "${userinfo#*:}")" ;;
    *) DB_USER="$(urldecode "$userinfo")" ;;
  esac
  case "$hostport" in
    \[*\]:*) DB_HOST="${hostport%%\]:*}"; DB_HOST="${DB_HOST#\[}"; DB_PORT="${hostport##*\]:}" ;;
    \[*\]) DB_HOST="${hostport#[}"; DB_HOST="${DB_HOST%]}" ;;
    *:*) DB_HOST="${hostport%%:*}"; DB_PORT="${hostport##*:}" ;;
    *) DB_HOST="$hostport" ;;
  esac
  [ -n "$DB_HOST" ] || die "DATABASE_URL has no host (value not shown)"
  case "$DB_PORT" in *[!0-9]*|"") die "DATABASE_URL port is not numeric (value not shown)" ;; esac
  HOST_KNOWN=1
}

is_production_looking() {
  local host_lc db_lc
  [ "$HOST_KNOWN" -eq 1 ] || return 0 # unknown host (defaults file): gate it
  host_lc="$(printf '%s' "$DB_HOST" | tr '[:upper:]' '[:lower:]')"
  db_lc="$(printf '%s' "$DB_NAME" | tr '[:upper:]' '[:lower:]')"
  case "$host_lc" in
    localhost|127.0.0.1|::1|*.local|host.docker.internal) ;;
    *) return 0 ;;
  esac
  case "$host_lc $db_lc" in
    *prod*|*live*) return 0 ;;
  esac
  return 1
}

validate_db_name() {
  [[ "$1" =~ ^[A-Za-z0-9_$-]+$ ]] \
    || die "invalid database name: '$1' (allowed: letters, digits, _ \$ -)"
}

# Build client connection args into CONN_ARGS; password goes via MYSQL_PWD.
CONN_ARGS=()
build_conn_args() {
  local client_bin="$1"
  CONN_ARGS=()
  if [ -n "${NSOS_MY_CNF:-}" ]; then
    [ -f "$NSOS_MY_CNF" ] || die "NSOS_MY_CNF file not found: $NSOS_MY_CNF"
    CONN_ARGS+=("--defaults-extra-file=$NSOS_MY_CNF")
  else
    [ -n "$DB_USER" ] || die "DATABASE_URL has no user (value not shown)"
    CONN_ARGS+=("--host=$DB_HOST" "--port=$DB_PORT" "--user=$DB_USER" --protocol=TCP)
  fi
  if [ -n "${NSOS_DB_SSL_MODE:-}" ]; then
    case "$NSOS_DB_SSL_MODE" in
      DISABLED|PREFERRED|REQUIRED|VERIFY_CA|VERIFY_IDENTITY) ;;
      *) die "NSOS_DB_SSL_MODE must be DISABLED|PREFERRED|REQUIRED|VERIFY_CA|VERIFY_IDENTITY" ;;
    esac
    if "$client_bin" --version 2>/dev/null | grep -qi mariadb; then
      case "$NSOS_DB_SSL_MODE" in
        DISABLED) CONN_ARGS+=(--skip-ssl) ;;
        VERIFY_CA|VERIFY_IDENTITY) CONN_ARGS+=(--ssl --ssl-verify-server-cert) ;;
        *) CONN_ARGS+=(--ssl) ;;
      esac
    else
      CONN_ARGS+=("--ssl-mode=$NSOS_DB_SSL_MODE")
    fi
  fi
}

run_client() { # run_client <bin> [args...] -- password via env, never argv
  local bin="$1"; shift
  if [ -n "$DB_PASS" ] && [ -z "${NSOS_MY_CNF:-}" ]; then
    MYSQL_PWD="$DB_PASS" "$bin" "${CONN_ARGS[@]}" "$@"
  else
    "$bin" "${CONN_ARGS[@]}" "$@"
  fi
}
# --- end shared connection parsing ---

DUMP="${1:-}"
[ -n "$DUMP" ] || die "usage: bash scripts/restore-db.sh <dump.sql.gz>"
[ -f "$DUMP" ] || die "dump file not found: $DUMP"

if [ -n "${DATABASE_URL:-}" ]; then
  parse_database_url "$DATABASE_URL"
fi
if [ -n "${NSOS_RESTORE_DB:-}" ]; then
  DB_NAME="$NSOS_RESTORE_DB"
fi
[ -n "$DB_NAME" ] || die "set DATABASE_URL (mysql://.../<db>) or NSOS_MY_CNF + NSOS_RESTORE_DB"
validate_db_name "$DB_NAME"

if [ "${NSOS_RESTORE_CONFIRM:-}" != "$DB_NAME" ]; then
  die "REFUSED: set NSOS_RESTORE_CONFIRM=$DB_NAME to confirm the exact target database."
fi
if is_production_looking && [ "${NSOS_RESTORE_ALLOW_PRODUCTION:-}" != "1" ]; then
  die "REFUSED: host '${DB_HOST:-unknown}' / db '$DB_NAME' looks non-local or production-like. Re-run with NSOS_RESTORE_ALLOW_PRODUCTION=1 if this restore is deliberate."
fi

# Local artifact checks before touching any server.
gzip -t "$DUMP" || die "gzip integrity check failed for $DUMP"
TABLES_IN_DUMP="$(zcat "$DUMP" | grep -c '^CREATE TABLE' || true)"
[ "$TABLES_IN_DUMP" -gt 0 ] || die "dump contains no CREATE TABLE statements; refusing to restore nothing"
if [ -f "$DUMP.sha256" ]; then
  ( cd "$(dirname "$DUMP")" && sha256sum -c "$(basename "$DUMP").sha256" >/dev/null ) \
    || die "SHA-256 checksum verification FAILED for $DUMP; refusing to restore"
  printf 'restore-db: checksum ok for %s\n' "$DUMP"
elif [ "${NSOS_RESTORE_ALLOW_NO_CHECKSUM:-}" = "1" ]; then
  printf 'restore-db: WARNING: no %s.sha256; proceeding only because NSOS_RESTORE_ALLOW_NO_CHECKSUM=1\n' "$DUMP" >&2
else
  die "REFUSED: $DUMP.sha256 not found. Restore a checksummed backup, or set NSOS_RESTORE_ALLOW_NO_CHECKSUM=1 deliberately."
fi

MYSQL_BIN="$(command -v mysql || command -v mariadb || true)"
[ -n "$MYSQL_BIN" ] || die "neither mysql nor mariadb client found on PATH"

if [ "${NSOS_RESTORE_DRY_RUN:-}" = "1" ]; then
  printf 'restore-db: DRY RUN plan: restore %s (tables=%s) -> db=%s host=%s port=%s (no connection; non-empty check skipped)\n' \
    "$DUMP" "$TABLES_IN_DUMP" "$DB_NAME" "${DB_HOST:-unknown}" "$DB_PORT"
  exit 0
fi

build_conn_args "$MYSQL_BIN"

EXISTING="$(run_client "$MYSQL_BIN" --batch --skip-column-names -e \
  "SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA='$DB_NAME';")" \
  || die "cannot connect to host '${DB_HOST:-unknown}' (check DATABASE_URL/NSOS_MY_CNF)"
if [ "$EXISTING" -gt 0 ] && [ "${NSOS_RESTORE_ALLOW_NONEMPTY:-}" != "1" ]; then
  die "REFUSED: target '$DB_NAME' already has $EXISTING tables. Restore into a fresh database, or set NSOS_RESTORE_ALLOW_NONEMPTY=1 to overwrite (stale extra tables would remain)."
fi

run_client "$MYSQL_BIN" -e \
  "CREATE DATABASE IF NOT EXISTS \`$DB_NAME\` CHARACTER SET utf8mb4;"

printf 'restore-db: restoring %s -> db=%s host=%s (existing tables=%s)\n' \
  "$DUMP" "$DB_NAME" "${DB_HOST:-unknown}" "$EXISTING"
START_S="$(date +%s)"
zcat "$DUMP" | run_client "$MYSQL_BIN" "$DB_NAME"
ELAPSED_S="$(( $(date +%s) - START_S ))"

RESTORED_TABLES="$(run_client "$MYSQL_BIN" --batch --skip-column-names "$DB_NAME" -e \
  "SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_TYPE='BASE TABLE';")"
printf 'restore-db: OK db=%s tables=%s (dump had %s CREATE TABLE) elapsed=%ss\n' \
  "$DB_NAME" "$RESTORED_TABLES" "$TABLES_IN_DUMP" "$ELAPSED_S"

HAS_SCHOOLS="$(run_client "$MYSQL_BIN" --batch --skip-column-names "$DB_NAME" -e \
  "SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='schools';")"
if [ "$HAS_SCHOOLS" -gt 0 ]; then
  run_client "$MYSQL_BIN" --batch "$DB_NAME" -e \
    "SELECT shortCode, name FROM schools WHERE shortCode='NSOSSTAGING';" || true
fi
printf 'restore-db: now run full verification (docs/BACKUP_RESTORE.md section 4) before serving traffic\n'
