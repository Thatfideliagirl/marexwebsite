#!/usr/bin/env bash
# Static preview export: parks the API routes (a static host can't run them), builds, restores.
set -euo pipefail
cd "$(dirname "$0")/.."
mv src/app/api /tmp/marex-api-parked
trap 'mv /tmp/marex-api-parked src/app/api' EXIT
rm -rf out
PREVIEW=1 NEXT_PUBLIC_DEMO=1 npx next build
python3 scripts/postprocess-preview.py out
