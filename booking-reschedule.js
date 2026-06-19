/**
 * QA Race Test — POST /api/mcu_booking/{id}/reschedule
 *
 * Sends concurrent reschedules to the same target date.
 *
 * Required in .env:
 *   BOOKING_IDS=id1,id2,id3
 *
 * Run:
 *   source .env && k6 run --vus 50 --iterations 1 booking-reschedule.js
 *
 * Edit payload: payloads/booking-reschedule.json
 */

import { config } from './lib/config.js';
import { api, classifyResponse } from './lib/http.js';
import { loadPayload, applyPayloadTemplate, pickId } from './lib/helpers.js';

const payloadTemplate = loadPayload('./payloads/booking-reschedule.json');

export function setup() {
  if (!config.bookingIds.length) {
    throw new Error('Set BOOKING_IDS in .env (comma-separated booking ids).');
  }
}

export default function () {
  const bookingId = pickId(config.bookingIds, __VU, 'BOOKING_IDS');
  const body = applyPayloadTemplate(payloadTemplate);

  classifyResponse(
    api('POST', `/api/mcu_booking/${bookingId}/reschedule`, body, {
      'X-REQUEST-PLATFORM': 'PORTAL',
    }),
  );
}
