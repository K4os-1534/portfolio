#!/usr/bin/env bash
set -euo pipefail
# SQL assertions run inside transactions. API tests create and remove their own local users and files.
psql_local=(docker exec -i "${PORTFOLIO_TEST_DB_CONTAINER:-supabase_db_k4os-portfolio}" psql -X -U postgres -d postgres -v ON_ERROR_STOP=1)
"${psql_local[@]}" < supabase/tests/access.sql
"${psql_local[@]}" < supabase/tests/integrity.sql
snapshot() {
  "${psql_local[@]}" -At <<'SQL'
select format('select %L, md5(coalesce(string_agg(to_jsonb(r)::text, chr(10) order by to_jsonb(r)::text), %L)) from public.%I r',
              tablename, '', tablename)
from pg_tables where schemaname='public' order by tablename
\gexec
SQL
}
first=$(snapshot)
"${psql_local[@]}" < supabase/seed.sql >/dev/null
test -n "$first" && test "$first" = "$(snapshot)"
echo "PASS seed replay preserves all public rows, timestamps and audit history"
node scripts/test-storage.mjs
