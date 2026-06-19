/**
 * QA Race Test — GET /api/capacity/available-slot/{date}/{facility_id}
 *
 * Run:
 *   source .env && k6 run --vus 50 --iterations 1 capacity-available-slot.js
 */

import { check } from 'k6';
import { config } from './lib/config.js';
import { api } from './lib/http.js';

export default function () {
  const path = `/api/capacity/available-slot/${config.bookingDate}/${config.facilityId}`;
  const res = api('GET', path);

  check(res, {
    'status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'has capacity data': (r) => {
      try {
        return r.json('data.total_count') !== undefined;
      } catch (_) {
        return false;
      }
    },
  });
}
