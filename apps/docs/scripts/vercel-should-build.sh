#!/usr/bin/env bash
# Docs service: exit 0 = skip deploy, exit 1 = run build.
set -euo pipefail

if ! git rev-parse HEAD^ >/dev/null 2>&1; then
  exit 1
fi

mapfile -t changed < <(git diff --name-only HEAD^ HEAD)

if ((${#changed[@]} == 0)); then
  exit 1
fi

for f in "${changed[@]}"; do
  case "$f" in
    apps/docs/*) exit 1 ;;
  esac
done

echo "No apps/docs changes — skipping docs service build."
exit 0