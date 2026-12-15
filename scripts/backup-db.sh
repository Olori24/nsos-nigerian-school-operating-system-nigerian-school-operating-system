#!/usr/bin/env bash
# NSOS logical database backup (mysqldump/mariadb-dump -> gzip + SHA-256).
#
# Usage:
#   DATABASE_URL='mysql://user:pass@host:3306/dbname' bash scripts/backup-db.sh [outdir]
#   pnpm db:backup -- [outdir]            # same thing, via package.json
#
# Invoke via `bash scripts/backup-db.sh` (or `chmod +x scripts/backup-db.sh`
# first): the snapshot-push path used for PR #104 does not preserve the
# executable bit, so do not rely on `./scripts/backup-db.sh` working.
#
# Credentials (pick one; never commit either):
#   DATABASE_URL   mysql:// URL, same variable the app uses. The password is
#                  passed to the dump client via MYSQL_PWD, never on argv,
#                  and this script never prints the URL or password.
#   NSOS_MY_CNF    path to a MySQL defaults file (mode 600) holding
#                  host/user/password; then NSOS_BACKUP_DB must name the DB.
#
# Safety gates:
#   * A non-local / production-looking host (anything that is not
#     localhost/127.0.0.1/::1/*.local/host.docker.internal, a host or DB name
#     containing prod/production/live, or an unknown host from NSOS_MY_CNF)
#     is REFUSED unless NSOS_BACKUP_ALLOW_PRODUCTION=1. Backing up Enzonic
#     staging therefore needs that flag deliberately; that friction is the
#     point.
#   * NSOS_BACKUP_DB overrides the database named in DATABASE_URL.
#   * NSOS_BACKUP_DRY_RUN=1 evaluates the gates and prints the plan without
#     connecting or writing anything.
#   * NSOS_DB_SSL_MODE=DISABLED|PREFERRED|REQUIRED|VERIFY_CA|VERIFY_IDENTITY
#     adds the matching TLS flags for the detected client flavor.
#
# Output (umask 077, timestamped, never overwritten):
#   <outdir>/nsos-<db>-<UTC stamp>.sql.gz          (default outdir ./backups)
#   <outdir>/nsos-<db>-<UTC stamp>.sql.gz.sha256   (basename-only, portable)
#   <outdir>/nsos-<db>-<UTC stamp>.sql.gz.manifest.txt
# A dump with zero CREATE TABLE statements, a failed gzip check, or a failed
# dump client aborts and removes the partial file. Encrypt (age/gpg) and copy
# off-provider afterwards; see docs/BACKUP_RESTORE.md. Never commit dumps.
set -euo pipefail
umask 077

die() { printf 'backup-db: %s\n' "$*" >&2; exit 1; }

# --- shared connection parsing (keep in sync with scripts/restore-db.sh) ---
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

OUTDIR="${1:-${NSOS_BACKUP_DIR:-./backups}}"

if [ -n "${DATABASE_URL:-}" ]; then
  parse_database_url "$DATABASE_URL"
fi
if [ -n "${NSOS_BACKUP_DB:-}" ]; then
  DB_NAME="$NSOS_BACKUP_DB"
fi
[ -n "$DB_NAME" ] || die "set DATABASE_URL (mysql://.../<db>) or NSOS_MY_CNF + NSOS_BACKUP_DB"
validate_db_name "$DB_NAME"

if is_production_looking && [ "${NSOS_BACKUP_ALLOW_PRODUCTION:-}" != "1" ]; then
  die "REFUSED: host '${DB_HOST:-unknown}' / db '$DB_NAME' looks non-local or production-like. Re-run with NSOS_BACKUP_ALLOW_PRODUCTION=1 if this backup is deliberate."
fi

DUMP_BIN="$(command -v mysqldump || command -v mariadb-dump || true)"
[ -n "$DUMP_BIN" ] || die "neither mysqldump nor mariadb-dump found on PATH"
MYSQL_BIN="$(command -v mysql || command -v mariadb || true)"
[ -n "$MYSQL_BIN" ] || die "neither mysql nor mariadb client found on PATH"

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="$OUTDIR/nsos-${DB_NAME}-${STAMP}.sql.gz"

if [ "${NSOS_BACKUP_DRY_RUN:-}" = "1" ]; then
  printf 'backup-db: DRY RUN plan: dump db=%s host=%s port=%s -> %s (no connection, nothing written)\n' \
    "$DB_NAME" "${DB_HOST:-unknown}" "$DB_PORT" "$OUT"
  exit 0
fi

build_conn_args "$DUMP_BIN"

# Connectivity + server version first, so a bad target fails before any file.
SERVER_VERSION="$(run_client "$MYSQL_BIN" --batch --skip-column-names \
  -e 'SELECT VERSION();')" \
  || die "cannot connect to host '${DB_HOST:-unknown}' db '$DB_NAME' (check DATABASE_URL/NSOS_MY_CNF)"

mkdir -p "$OUTDIR"
[ ! -e "$OUT" ] || die "refusing to overwrite existing $OUT"
TMP_OUT="$OUT.tmp.$$"
trap 'rm -f "$TMP_OUT"' EXIT

EXTRA=()
if "$DUMP_BIN" --version 2>/dev/null | grep -qi mariadb; then
  # mariadb-dump rejects the Oracle-only flags below (rehearsal run 1).
  EXTRA+=(--skip-lock-tables)
else
  EXTRA+=(--set-gtid-purged=OFF --column-statistics=0 --no-tablespaces)
fi

printf 'backup-db: dumping db=%s host=%s server=%s -> %s\n' \
  "$DB_NAME" "${DB_HOST:-unknown}" "$SERVER_VERSION" "$OUT"
run_client "$DUMP_BIN" \
  --single-transaction --quick --routines --triggers --events \
  --hex-blob --default-character-set=utf8mb4 "${EXTRA[@]}" \
  "$DB_NAME" | gzip -c > "$TMP_OUT"

gzip -t "$TMP_OUT" || die "gzip integrity check failed; discarding partial dump"
TABLES="$(zcat "$TMP_OUT" | grep -c '^CREATE TABLE' || true)"
[ "$TABLES" -gt 0 ] || die "dump contains no CREATE TABLE statements; discarding (empty-dump guard)"
BYTES="$(stat -c%s "$TMP_OUT" 2>/dev/null || stat -f%z "$TMP_OUT")"
[ "$BYTES" -gt 0 ] || die "dump is empty; discarding"

mv "$TMP_OUT" "$OUT"
trap - EXIT
( cd "$OUTDIR" && sha256sum "$(basename "$OUT")" > "$(basename "$OUT").sha256" )
GIT_SHA="$(git rev-parse HEAD 2>/dev/null || printf 'unknown')"
{
  printf 'file=%s\n' "$(basename "$OUT")"
  printf 'created_utc=%s\n' "$STAMP"
  printf 'source_db=%s\n' "$DB_NAME"
  printf 'source_host=%s\n' "${DB_HOST:-unknown}"
  printf 'server_version=%s\n' "$SERVER_VERSION"
  printf 'git_sha=%s\n' "$GIT_SHA"
  printf 'create_table_count=%s\n' "$TABLES"
  printf 'bytes=%s\n' "$BYTES"
  printf 'sha256=%s\n' "$(cut -d' ' -f1 "$OUT.sha256")"
} > "$OUT.manifest.txt"

printf 'backup-db: OK %s tables=%s bytes=%s sha256=%s\n' \
  "$OUT" "$TABLES" "$BYTES" "$(cut -d' ' -f1 "$OUT.sha256")"
printf 'backup-db: next: encrypt (age/gpg), copy off-provider, record manifest (docs/BACKUP_RESTORE.md)\n'
