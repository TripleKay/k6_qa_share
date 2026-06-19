# K6 MCU Race QA

Simple k6 scripts for QA to test **race conditions** on MCU booking and capacity APIs.

Each API has **one script** and **one payload file**. Scripts only define the API call — **you control load via k6 CLI** (`--vus`, `--iterations`, `--duration`, etc.).

Requires [k6](https://k6.io/docs/get-started/installation/) and a running heal-backend with Redis.

## Quick start (direct k6 — no run.sh)

k6 does **not** read `.env` files. Load variables into your shell first, then run k6:

```bash
cd K6-mcu-race-qa
cp config.example.env .env
# Edit .env — set BASE_URL, AUTH_TOKEN, FACILITY_ID, PACKAGE_ID

source .env
k6 run --vus 50 --iterations 1 booking-create.js
```

### Option A — `source .env` (recommended)

```bash
cd K6-mcu-race-qa
source .env
k6 run --vus 50 --iterations 1 booking-create.js
```

Run this in the **same terminal** each time (or add `source .env` before every command).

### Option B — pass `-e` on the k6 command

No `.env` file needed — set everything inline:

```bash
cd K6-mcu-race-qa

k6 run \
  -e BASE_URL=https://heal-backend.test \
  -e AUTH_TOKEN=your_token \
  -e FACILITY_ID=312280979022276 \
  -e PACKAGE_ID=689192951820851 \
  -e BOOKING_DATE=2026-06-18 \
  --vus 50 \
  --iterations 1 \
  booking-create.js
```

### Option C — export once in the terminal

```bash
export BASE_URL=https://heal-backend.test
export AUTH_TOKEN=your_token
export FACILITY_ID=312280979022276
export PACKAGE_ID=689192951820851
export BOOKING_DATE=2026-06-18

k6 run --vus 50 --iterations 1 booking-create.js
```

## k6 load flags

Scripts have **no built-in VU count or duration**:

```bash
# Smoke — 1 user, 1 request (default if you omit flags)
k6 run booking-create.js

# Thundering herd — 50 users, 1 request each
k6 run --vus 50 --iterations 1 booking-create.js

# 10 users for 30 seconds
k6 run --vus 10 --duration 30s booking-update.js

# Override one env var for a single run
k6 run -e BOOKING_DATE=2026-07-01 --vus 50 --iterations 1 booking-create.js
```

| Flag | Example | Use for |
|------|---------|---------|
| `--vus` | `50` | Concurrent virtual users |
| `--iterations` | `1` | Requests per user (race = usually `1`) |
| `--duration` | `30s` | Run length (alternative to iterations) |
| `-e VAR=value` | `-e BOOKING_DATE=2026-07-01` | Pass env to the script |

## Examples by script

```bash
source .env

# Booking create race
k6 run --vus 50 --iterations 1 booking-create.js

# Booking update (needs BOOKING_IDS in .env or -e)
k6 run --vus 50 --iterations 1 booking-update.js

# Reschedule
k6 run --vus 50 --iterations 1 booking-reschedule.js

# Date add (needs PACKAGE_SALE_IDS)
k6 run --vus 50 --iterations 1 booking-date-add.js

# Cancel
k6 run --vus 50 --iterations 1 booking-cancel.js

# Capacity APIs
k6 run --vus 50 --iterations 1 capacity-create.js
k6 run --vus 50 --iterations 1 capacity-update.js
k6 run --vus 50 --iterations 1 capacity-available-slot.js
```

With inline IDs:

```bash
k6 run \
  -e BASE_URL=https://heal-backend.test \
  -e AUTH_TOKEN=your_token \
  -e FACILITY_ID=1 \
  -e PACKAGE_ID=1 \
  -e BOOKING_IDS=111,222,333 \
  --vus 50 --iterations 1 \
  booking-update.js
```

## Scripts (one per API)

| Script | Method | Endpoint | Payload |
|--------|--------|----------|---------|
| `booking-create.js` | POST | `/api/mcu_booking` | `payloads/booking-create.json` |
| `booking-update.js` | POST | `/api/mcu_booking/{id}` | `payloads/booking-update.json` |
| `booking-reschedule.js` | POST | `/api/mcu_booking/{id}/reschedule` | `payloads/booking-reschedule.json` |
| `booking-date-add.js` | POST | `/api/mcu_booking/package-date-booking` | `payloads/booking-date-add.json` |
| `booking-cancel.js` | DELETE | `/api/mcu_booking/{id}` | `payloads/booking-cancel.json` |
| `capacity-create.js` | POST | `/api/capacity/create` | `payloads/capacity-create.json` |
| `capacity-update.js` | POST | `/api/capacity/update` | `payloads/capacity-update.json` |
| `capacity-available-slot.js` | GET | `/api/capacity/available-slot/{date}/{facility_id}` | _(no body)_ |

## Environment variables

Read from `__ENV` — set via `source .env`, `export`, or `k6 run -e`:

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | `http://localhost:8000` | API base URL |
| `AUTH_TOKEN` | — | Bearer token |
| `FACILITY_ID` | `1` | Facility under test |
| `PACKAGE_ID` | `1` | MCU package ID |
| `BOOKING_DATE` | +14 days | Primary capacity date |
| `ALTERNATE_BOOKING_DATE` | +21 days | Target date for update/reschedule |
| `CAPACITY_LIMIT` | `10` | Used in payload templates |
| `CAPACITY_UPDATE_TOTAL_COUNT` | `15` | Used in capacity-update payload |
| `BOOKING_IDS` | — | Comma-separated IDs (update/reschedule/cancel) |
| `PACKAGE_SALE_IDS` | — | Comma-separated IDs (date-add) |

## How each test works

1. **Setup** (some scripts) — validates required env vars (`BOOKING_IDS`, `PACKAGE_SALE_IDS`)
2. **Race** — k6 runs N users per your `--vus` / `--iterations` flags
3. **Review** — check k6 summary + verify capacity/bookings manually

Expected under load (not necessarily a bug):

- HTTP 500 + `"Capacity slot is busy"` — Redis lock rejected the request
- `"Capacity is full"` — no slots left

## Recommended QA order

1. `capacity-create.js` or ensure capacity exists for `BOOKING_DATE`
2. `booking-create.js` — main overbooking test
3. `capacity-available-slot.js` — read consistency smoke
4. `booking-update.js` / `booking-reschedule.js` / `booking-cancel.js` — set `BOOKING_IDS` first
5. `booking-date-add.js` — set `PACKAGE_SALE_IDS` first
6. `capacity-update.js` — concurrent admin updates

## Edit payloads

Payloads use placeholders replaced at runtime:

- `{{FACILITY_ID}}`, `{{PACKAGE_ID}}`, `{{BOOKING_DATE}}`, `{{ALTERNATE_BOOKING_DATE}}`
- `{{CAPACITY_LIMIT}}`, `{{CAPACITY_UPDATE_TOTAL_COUNT}}`
- `{{PATIENT_NAME}}`, `{{PATIENT_PHONE}}`, `{{IDENTITY_NUMBER}}` — auto-filled per user in create test
- `{{PACKAGE_SALE_ID}}` — from `PACKAGE_SALE_IDS` in env (date-add)

## Folder structure

```
K6-mcu-race-qa/
├── README.md
├── config.example.env
├── booking-create.js
├── booking-update.js
├── ...
├── lib/
│   ├── config.js
│   ├── http.js
│   └── helpers.js
└── payloads/
    ├── booking-create.json
    └── ...
```

## Related

Full load-test suite with reports and scenarios: `../k6-race-tests/`
