#!/usr/bin/env bash
#
# Run a QA race test with .env loaded automatically.
#
# Usage:
#   ./run.sh --vus 50 --iterations 1 booking-create.js
#   ./run.sh --vus 10 --duration 30s booking-update.js
#
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
  echo "Loaded .env — BASE_URL=${BASE_URL:-?} FACILITY_ID=${FACILITY_ID:-?} BOOKING_DATE=${BOOKING_DATE:-+(14 days default)}"
else
  echo ""
  echo "WARN: .env not found — copy config.example.env to .env and fill in values."
  echo ""
fi

exec k6 run "$@"
