#!/usr/bin/env bash
# Runs the Supabase migrations and the RLS isolation check on a throwaway local Postgres.
# Needs Postgres 15+ binaries (initdb, pg_ctl, psql) installed. Leaves nothing behind.
set -euo pipefail

PG_BIN="${PG_BIN:-$(dirname "$(command -v initdb 2>/dev/null || ls -d /usr/lib/postgresql/*/bin/initdb | tail -1)")}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
PORT="${PG_TEST_PORT:-54329}"
trap '"$PG_BIN/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT

# Postgres refuses to run as root, so use a normal user when we are root.
RUN=()
if [ "$(id -u)" = "0" ]; then
  chown -R nobody "$TMP"
  RUN=(runuser -u nobody --)
fi

"${RUN[@]}" "$PG_BIN/initdb" -D "$TMP/data" -U postgres -A trust >/dev/null
"${RUN[@]}" "$PG_BIN/pg_ctl" -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses=''" -l "$TMP/log" -w start >/dev/null

PSQL=("${RUN[@]}" "$PG_BIN/psql" -h "$TMP" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q)
"${PSQL[@]}" -f "$ROOT/supabase/tests/local_supabase_stub.sql"
for f in "$ROOT"/supabase/migrations/*.sql; do
  "${PSQL[@]}" -f "$f"
done
"${PSQL[@]}" -f "$ROOT/supabase/tests/rls_isolation.sql" 2>&1 | sed 's/^psql:[^ ]* //'
