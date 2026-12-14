#!/bin/sh
# Apply supabase/migrations/*.sql in filename (timestamp) order, stopping on
# the first error, then drop a marker the compose healthcheck waits for.
# The postgres entrypoint may *source* this file (when it is not executable,
# e.g. on a Windows bind mount), so avoid `set -u`, which would leak into it.
set -e

for file in /migrations/*.sql; do
  [ -e "$file" ] || continue
  echo "applying migration: $(basename "$file")"
  psql -v ON_ERROR_STOP=1 --quiet --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$file"
done

touch /tmp/migrations-applied
echo "all migrations applied"
