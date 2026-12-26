#!/usr/bin/env bash
# Rebuilds the local database from the migration and seed. Usage: dev/reset-db.sh [database]
set -euo pipefail
cd "$(dirname "$0")/.."
db="${1:-pinout}"
server="${LOCAL_PG:-postgres://postgres@localhost:54322}"
psql -q "$server/postgres" -c "drop database if exists $db with (force)" -c "create database $db"
for file in dev/local-supabase.sql supabase/migrations/*.sql supabase/seed.sql; do
  psql -q -v ON_ERROR_STOP=1 "$server/$db" -f "$file"
done
echo "Database $db is ready"
